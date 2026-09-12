import { createElement } from "react";
import { render } from "react-email";
import PitchGuestPost, {
  subject as guestPostSubject,
  type PitchGuestPostProps,
} from "../../../emails/pitch-guest-post";
import PitchResourceMention, {
  subject as resourceMentionSubject,
  type PitchResourceMentionProps,
} from "../../../emails/pitch-resource-mention";
import PitchToolDli, {
  subject as toolDliSubject,
  type PitchToolDliProps,
} from "../../../emails/pitch-tool-dli";

/** HTML only. Does not call Resend or send mail. */
export async function renderPitchResourceMention(props: PitchResourceMentionProps = {}) {
  const html = await render(createElement(PitchResourceMention, props));
  return { subject: resourceMentionSubject, html };
}

/** HTML only. Does not call Resend or send mail. */
export async function renderPitchGuestPost(props: PitchGuestPostProps = {}) {
  const html = await render(createElement(PitchGuestPost, props));
  return { subject: guestPostSubject, html };
}

/** HTML only. Does not call Resend or send mail. */
export async function renderPitchToolDli(props: PitchToolDliProps = {}) {
  const html = await render(createElement(PitchToolDli, props));
  return { subject: toolDliSubject, html };
}
