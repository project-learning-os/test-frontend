export interface User {
    id: number;
    email: string;
    username: string;
    nickname: string;
    profile_picture_url: string | null;
    is_email_verified: boolean;
    has_password: boolean;
    has_google: boolean;
    account_type: 'learner' | 'educator';
    created_at: string;
}