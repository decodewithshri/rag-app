/**
 * Seed script to create the default admin user
 * Run with: npm run seed:admin
 */

import { config } from 'dotenv';
import { createClient } from '@supabase/supabase-js';

// Load environment variables from .env.local
config({ path: '.env.local' });

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY!;
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'shrikant@lokhande.me';
const ADMIN_PASSWORD = 'password'; // Default admin password

async function seedAdmin() {
    if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
        console.error('❌ Missing Supabase credentials in environment variables');
        process.exit(1);
    }

    // Create admin client with service role key
    const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
        auth: {
            autoRefreshToken: false,
            persistSession: false,
        },
    });

    console.log(`🔧 Creating admin user: ${ADMIN_EMAIL}`);
    console.log(`🔑 Default password: ${ADMIN_PASSWORD}`);

    // Create admin user using Admin API
    const { data, error } = await supabase.auth.admin.createUser({
        email: ADMIN_EMAIL,
        password: ADMIN_PASSWORD,
        email_confirm: true, // Auto-confirm the email
        user_metadata: {
            role: 'admin',
        },
    });

    if (error) {
        if (error.message.includes('already been registered')) {
            console.log('ℹ️  Admin user already exists. Resetting password...');

            // Get the user by email first
            const { data: users } = await supabase.auth.admin.listUsers();
            const adminUser = users?.users.find(u => u.email === ADMIN_EMAIL);

            if (adminUser) {
                const { error: updateError } = await supabase.auth.admin.updateUserById(
                    adminUser.id,
                    { password: ADMIN_PASSWORD }
                );

                if (updateError) {
                    console.error('❌ Error resetting password:', updateError.message);
                    process.exit(1);
                }

                // Ensure profile exists with admin role
                await ensureAdminProfile(supabase, adminUser.id, ADMIN_EMAIL);

                console.log('✅ Password reset successfully!');
                console.log('');
                console.log('📝 Login credentials:');
                console.log(`   Email: ${ADMIN_EMAIL}`);
                console.log(`   Password: ${ADMIN_PASSWORD}`);
            }
        } else {
            console.error('❌ Error creating admin user:', error.message);
            process.exit(1);
        }
    } else {
        // Ensure profile exists with admin role
        await ensureAdminProfile(supabase, data.user.id, ADMIN_EMAIL);

        console.log('✅ Admin user created successfully!');
        console.log('');
        console.log('📝 Login credentials:');
        console.log(`   Email: ${ADMIN_EMAIL}`);
        console.log(`   Password: ${ADMIN_PASSWORD}`);
        console.log('');
        console.log('⚠️  Please change your password after first login!');
    }
}

async function ensureAdminProfile(supabase: any, userId: string, email: string) {
    console.log('🔧 Ensuring admin profile exists in profiles table...');

    // Try to upsert the profile with admin role
    const { error } = await supabase
        .from('profiles')
        .upsert(
            {
                id: userId,
                email: email,
                role: 'admin',
                updated_at: new Date().toISOString(),
            },
            { onConflict: 'id' }
        );

    if (error) {
        console.error('❌ Error setting admin profile:', error.message);
        // Don't exit - the user might still work
    } else {
        console.log('✅ Admin profile set in profiles table!');
    }
}

seedAdmin();
