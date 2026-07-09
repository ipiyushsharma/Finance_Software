import { Request, Response } from 'express';
import { User } from '../models/index';

// =====================
// REGISTER USER
// =====================
export const registerUser = async (req: Request, res: Response): Promise<void> => {
    try {
        const {
            cin, userid, password, email, phone,
            company_name, corporate_address, registered_address, pan
        } = req.body;

        // Validate required fields
        if (!cin || !userid || !password || !email || !phone) {
            res.status(400).json({ error: 'Missing required fields' });
            return;
        }

        // Check if user already exists
        const existingUser = await User.findOne({ where: { cin } });
        if (existingUser) {
            res.status(400).json({ error: 'User with this CIN already exists' });
            return;
        }

        // Check if userid already exists
        const existingUserid = await User.findOne({ where: { userid } });
        if (existingUserid) {
            res.status(400).json({ error: 'This userid is already taken' });
            return;
        }

        // Create new user
        await User.create({
            cin,
            userid,
            password,
            email,
            phone,
            company_name: company_name || '',
            corporate_address: corporate_address || '',
            registered_address: registered_address || '',
            pan: pan || '',
        });

        res.status(201).json({ message: 'User registered successfully' });
    } catch (error) {
        console.error('Registration error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

// =====================
// LOGIN USER
// =====================
export const loginUser = async (req: Request, res: Response): Promise<void> => {
    try {
        const { userid, password } = req.body;

        // Validate required fields
        if (!userid || !password) {
            res.status(400).json({ error: 'Userid and password are required' });
            return;
        }

        // Find user
        const user = await User.findOne({ where: { userid, password } });

        if (!user) {
            res.status(401).json({ error: 'Invalid userid or password' });
            return;
        }

        res.status(200).json({
            message: 'Login successful',
            userid: user.get('userid'),
            cin: user.get('cin'),
        });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};