import { AccountActionForm } from '@/components/auth/account-action-form';
export default function Page({ searchParams }: { searchParams: { token?: string } }) { return <AccountActionForm mode="verify" token={searchParams.token} />; }
