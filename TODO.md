# Project Backlog & Future Improvements

## Security & Authentication

- [ ] **Revoke Token on Account Deletion:** Automatically blacklist the current JWT when a user deletes their profile.
- [ ] **Prevent Login for Soft-Deleted Users:** Ensure `AuthService` strictly rejects login attempts from accounts with a `deleted_at` timestamp.
- [ ] **Implement Refresh Tokens:** Add access/refresh token rotation for better security and UX.

## Authorization & Roles

- [ ] **Admin Overrides:** Allow users with `Role.ADMIN` to moderate or delete any content regardless of ownership.

## Application Logic

- [ ] **Followers System:** Implement a Follow/Unfollow mechanism and filter the global feed based on following lists.

## Maintenance

- [ ] **Orphaned Files Cleanup:** Implement a Cron Job to periodically delete profile pictures of users who have been deleted for more than 30 days.
