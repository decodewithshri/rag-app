import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import Link from 'next/link';

export default async function AdminLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
        redirect('/auth/login?redirect=/admin');
    }

    const { data: profile } = await supabase
        .from('profiles')
        .select('role, email')
        .eq('id', user.id)
        .single();

    if (!profile || profile.role !== 'admin') {
        redirect('/chat');
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
            <nav className="bg-white/5 backdrop-blur-xl border-b border-white/10">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between h-16">
                        <div className="flex items-center gap-8">
                            <Link href="/admin" className="text-xl font-bold text-white">
                                RAG Admin
                            </Link>
                            <div className="hidden sm:flex gap-4">
                                <Link
                                    href="/admin"
                                    className="text-gray-300 hover:text-white px-3 py-2 rounded-lg hover:bg-white/10 transition"
                                >
                                    Documents
                                </Link>
                                <Link
                                    href="/chat"
                                    className="text-gray-300 hover:text-white px-3 py-2 rounded-lg hover:bg-white/10 transition"
                                >
                                    Chat
                                </Link>
                            </div>
                        </div>
                        <div className="flex items-center gap-4">
                            <span className="text-gray-400 text-sm hidden sm:block">{profile.email}</span>
                            <form action="/api/auth/signout" method="POST">
                                <button
                                    type="submit"
                                    className="text-gray-300 hover:text-white px-3 py-2 rounded-lg hover:bg-white/10 transition text-sm"
                                >
                                    Sign Out
                                </button>
                            </form>
                        </div>
                    </div>
                </div>
            </nav>
            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {children}
            </main>
        </div>
    );
}
