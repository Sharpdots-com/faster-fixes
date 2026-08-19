const configuredSender = process.env.MAIL_FROM?.trim();

// The application hostname and the verified transactional-email domain are
// often different in self-hosted deployments (for example, a Heroku hostname
// with a Sharpdots sender domain).
export const NO_REPLY_EMAIL =
  configuredSender || `noreply@${process.env.DOMAIN_NAME}`;
export const SENDER_EMAIL =
  configuredSender || `contact@${process.env.DOMAIN_NAME}`;
