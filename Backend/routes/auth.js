const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const fs = require('fs');
const path = require('path');

const router = express.Router();

const USERS_PATH = path.join(__dirname, '..', 'data', 'users.json');
const JWT_SECRET = process.env.JWT_SECRET || 'supersecret_jwt_key_change_me';

function normalizeInviteCode(v) {
  return String(v || '').trim().toUpperCase();
}

function normalizeEmail(v) {
  return String(v || '').trim().toLowerCase();
}

function normalizePhone(v) {
  // Keep digits only
  return String(v || '').replace(/\D/g, '');
}

function loadUsers() {
  if (!fs.existsSync(USERS_PATH)) return [];
  const raw = fs.readFileSync(USERS_PATH, 'utf-8');
  try {
    return JSON.parse(raw || '[]');
  } catch (e) {
    return [];
  }
}

function saveUsers(users) {
  fs.writeFileSync(USERS_PATH, JSON.stringify(users, null, 2));
}

function generateInviteCode(users) {
  let code;
  do {
    code = 'LS' + Math.floor(100000 + Math.random() * 900000); // e.g. LS123456
  } while (users.some((u) => u.inviteCode === code));
  return code;
}

function generateUserId(users) {
  // More unique than Date.now() alone (avoids collisions if multiple users created quickly)
  let id;
  do {
    id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  } while (users.some((u) => String(u.id) === id));
  return id;
}

const REFERRAL_BONUS = Number(process.env.REFERRAL_BONUS || 6);

router.get('/sponsor/:code', (req, res) => {
  try {
    const code = normalizeInviteCode(req.params.code);
    if (!code) return res.status(400).json({ message: 'Invite code is required' });

    const users = loadUsers();
    const sponsorUser = users.find((u) => normalizeInviteCode(u.inviteCode) === code);
    if (!sponsorUser) {
      return res.status(404).json({ message: 'Invalid invite code' });
    }

    return res.json({
      id: sponsorUser.id,
      name: sponsorUser.name,
      inviteCode: sponsorUser.inviteCode,
    });
  } catch (err) {
    console.error('Sponsor lookup error', err);
    return res.status(500).json({ message: 'Server error' });
  }
});

router.post('/register', async (req, res) => {
  try {
    const {
      name,
      email,
      password,
      sponsorId, // invite code of the sponsor / upline
      sponsorName,
      phone,
      address,
    } = req.body;

    const sponsorCode = normalizeInviteCode(sponsorId);
    const emailNormalized = normalizeEmail(email);
    const phoneDigits = normalizePhone(phone);

    if (!sponsorCode) {
      return res.status(400).json({ message: 'Invite code (Sponsor ID) is required' });
    }

    if (!name || !emailNormalized || !password) {
      return res.status(400).json({ message: 'Name, email and password are required' });
    }

    if (!phoneDigits) {
      return res.status(400).json({ message: 'Phone number is required' });
    }

    if (!/^\d{10}$/.test(phoneDigits)) {
      return res.status(400).json({ message: 'Phone must be a valid 10-digit number' });
    }

    const users = loadUsers();

    // Block registration without valid invite code, except for very first user
    let sponsorUser = null;
    if (users.length > 0) {
      // Match only by sponsor's inviteCode (case-insensitive)
      sponsorUser = users.find((u) => normalizeInviteCode(u.inviteCode) === sponsorCode);
      if (!sponsorUser) {
        return res.status(400).json({ message: 'Invalid invite code' });
      }
    }

    const existingEmail = users.find((u) => normalizeEmail(u.email) === emailNormalized);
    if (existingEmail) {
      return res.status(409).json({ message: 'Email already registered' });
    }

    const existingPhone = users.find((u) => normalizePhone(u.phone) === phoneDigits);
    if (existingPhone) {
      return res.status(409).json({ message: 'Phone number already registered' });
    }

    const hashed = await bcrypt.hash(password, 10);
    const inviteCode = generateInviteCode(users);

    const newUser = {
      id: generateUserId(users),
      name,
      email: emailNormalized,
      password: hashed,
      phone: phoneDigits,
      address: address || '',
      sponsorId: sponsorCode,
      sponsorName: sponsorUser ? sponsorUser.name : (sponsorName || ''),
      inviteCode,
      // Roles: member (default), franchise
      role: 'member',
      roleAssignedBy: null,
      roleAssignedAt: null,
      // Activation status is controlled by separate E-Pin store (not per-member pin)
      isActivated: false,
      activationPackage: null,
      activatedAt: null,
      balance: 0,
      totalIncome: 0,
      withdrawal: 0,
      freedomIncome: 0,
      dailyBonusIncome: 0,
      rankRewardIncome: 0,
      lastDailyCredit: new Date().toISOString().slice(0, 10),
      createdAt: new Date().toISOString(),
      // Optional extended profile fields
      gender: '',
      city: '',
      state: '',
      pinCode: '',
      age: '',
      panNo: '',
      aadhaarNo: '',
      nomineeName: '',
      nomineeRelation: '',
      upiNo: '',
      upiId: '',
      bankDetails: {
        accountHolder: '',
        bankName: '',
        accountNo: '',
        ifsc: '',
        branchName: '',
      },
    };

    // Track who invited this user (direct downline) on sponsor record
    // + give sponsor referral bonus
    if (sponsorUser) {
      if (!Array.isArray(sponsorUser.directInviteIds)) {
        sponsorUser.directInviteIds = [];
      }
      sponsorUser.directInviteIds.push(newUser.id);

      const bonus = Number.isFinite(REFERRAL_BONUS) ? REFERRAL_BONUS : 6;
      sponsorUser.balance = (sponsorUser.balance || 0) + bonus;
      sponsorUser.totalIncome = (sponsorUser.totalIncome || 0) + bonus;
      sponsorUser.referralIncome = (sponsorUser.referralIncome || 0) + bonus;
    }

    users.push(newUser);
    saveUsers(users);

    const token = jwt.sign({ id: newUser.id }, JWT_SECRET, { expiresIn: '7d' });
    const { password: _pw, ...userWithoutSensitive } = newUser;

    res.status(201).json({ user: userWithoutSensitive, token });
  } catch (err) {
    console.error('Register error', err);
    res.status(500).json({ message: 'Server error' });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const users = loadUsers();
    const emailNormalized = normalizeEmail(email);
    const user = users.find((u) => normalizeEmail(u.email) === emailNormalized);
    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const match = await bcrypt.compare(password, user.password);
    if (!match) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const token = jwt.sign({ id: user.id }, JWT_SECRET, { expiresIn: '7d' });
    const { password: _pw, ...userWithoutSensitive } = user;

    res.json({ user: userWithoutSensitive, token });
  } catch (err) {
    console.error('Login error', err);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
