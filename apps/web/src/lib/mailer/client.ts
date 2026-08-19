import "server-only";

import { createMailer } from "./mailer-factory";
import type { Mailer } from "./types";

let mailerInstance: Mailer | undefined;

function getMailer(): Mailer {
  mailerInstance ??= createMailer();
  return mailerInstance;
}

// Avoid requiring provider credentials while Next.js evaluates route modules
// during a production build. The configured provider is created only when an
// email or contact operation is actually invoked.
export const mailer = new Proxy({} as Mailer, {
  get(_target, property) {
    return Reflect.get(getMailer(), property);
  },
});

// Re-export types for convenience
export type {
  AddContactToSegmentOptions,
  Contact,
  CreateContactOptions,
  EmailAttachment,
  EmailResponse,
  Mailer,
  MailOptions,
  UpdateContactOptions,
} from "./types";

export { EmailError } from "./types";
