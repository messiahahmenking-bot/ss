# SecretShare MVP Deployment Guide

## Prerequisites

1. **Database**: Set up a PostgreSQL database (Supabase recommended)
2. **Redis**: Set up Redis for lock counters and rate limiting
3. **KMS**: Set up AWS KMS or GCP KMS for key management
4. **Environment Variables**: Configure all required environment variables

## Quick Start

### 1. Database Setup

Run the schema in `database/schema.sql` in your PostgreSQL database:

```sql
-- Copy and run the contents of database/schema.sql
```

### 2. Environment Configuration

Copy `.env.example` to `.env` and configure:

```bash
# Required
JWT_SECRET=your_secure_jwt_secret_here
DATABASE_URL=postgres://user:pass@host:5432/dbname
REDIS_URL=redis://:password@host:6379
MEMBER_PASSWORD=your_member_password_here

# Optional (for production)
KMS_PROVIDER=aws
AWS_KMS_KEY_ARN=arn:aws:kms:region:acct:key/xxxx
```

### 3. Local Development

```bash
npm install
npm run dev
```

### 4. Production Deployment

#### Vercel (Recommended)

1. Connect your GitHub repo to Vercel
2. Set environment variables in Vercel dashboard
3. Deploy automatically on push

#### Manual Deployment

```bash
npm run build
# Deploy dist/ folder to your hosting provider
# Deploy api/ folder as serverless functions
```

## Security Considerations

1. **KMS Integration**: Replace placeholder KMS code in `server/lib/crypto.js`
2. **Password Hashing**: Use bcrypt for password hashing in production
3. **HTTPS**: Ensure all traffic uses HTTPS
4. **Rate Limiting**: Implement additional rate limiting for API endpoints
5. **Audit Logging**: Enhance audit logging for compliance requirements

## Architecture Notes

- **Frontend**: React + Vite + Tailwind CSS
- **Backend**: Serverless functions (Vercel/Netlify)
- **Database**: PostgreSQL with Row Level Security
- **Caching**: Redis for lock counters and rate limiting
- **Encryption**: libsodium + KMS for secure key management

## Customization

- Modify `src/components/` for UI changes
- Update `api/` routes for backend logic
- Adjust `server/lib/` for encryption and database logic
- Customize `database/schema.sql` for additional features