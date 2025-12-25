# Security Policy

## Supported Versions

Currently supported versions with security updates:

| Version | Supported          |
| ------- | ------------------ |
| 1.0.x   | :white_check_mark: |

## Reporting a Vulnerability

If you discover a security vulnerability, please do NOT open a public issue.

Instead, please report it by:
1. Emailing the maintainers (if email is set up)
2. Opening a security advisory on GitHub

Please include:
- Description of the vulnerability
- Steps to reproduce
- Potential impact
- Suggested fix (if any)

We will respond to security reports within 48 hours and will work with you to resolve the issue promptly.

## Security Best Practices

When deploying NoteWeb:

1. **Environment Variables**: Never commit `.env` files with real credentials
2. **Database**: Use strong passwords and enable SSL connections
3. **Authentication**: Change default JWT secrets before production
4. **CORS**: Configure CORS for your specific domain in production
5. **HTTPS**: Always use HTTPS in production
6. **Rate Limiting**: Implement rate limiting for API endpoints
7. **Dependencies**: Regularly update dependencies to patch vulnerabilities
8. **Database Backups**: Maintain regular backups of your database

## Dependency Security

We use `npm audit` to check for known vulnerabilities. To check your installation:

```bash
cd backend && npm audit
cd frontend && npm audit
```

To fix vulnerabilities:

```bash
npm audit fix
```

## Security Updates

Security updates will be released as patch versions and documented in the CHANGELOG.
