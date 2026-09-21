// The registration form an event's "Enroll Now" button links to.
//
// Shared by the admin event editor (src/components/admin/EventsManager.tsx),
// the public event details page (src/components/newsroom/NewsPage.tsx) and the
// events APIs, so the stored value, the admin labels and the destination route
// can never drift apart.

export type EventRegistrationFormType = 'contact' | 'student' | 'worship24';

type EventRegistrationFormOption = {
  value: EventRegistrationFormType;
  /** Label shown beside the radio button in the admin event editor */
  label: string;
  /** Internal route the "Enroll Now" button navigates to */
  route: string;
};

export const EVENT_REGISTRATION_FORMS: readonly EventRegistrationFormOption[] = Object.freeze([
  { value: 'contact', label: "Enable 'Contact Form'", route: '/contact/getintouch' },
  { value: 'student', label: "Enable 'HMS Student Form'", route: '/contact/student-form' },
  { value: 'worship24', label: "Enable '24 Hours Worship Form'", route: '/contact/worship24' },
]);

/** Used when an event has registration enabled but no form recorded yet. */
export const DEFAULT_EVENT_REGISTRATION_FORM: EventRegistrationFormType = 'contact';

const FORM_ROUTES = new Map<EventRegistrationFormType, string>(
  EVENT_REGISTRATION_FORMS.map((option) => [option.value, option.route])
);

/**
 * Normalises any stored/incoming value to a valid form type.
 *
 * Uses a Map rather than a plain object so inherited keys can't slip through:
 * `'toString' in {}` is true, which would otherwise let a junk value validate
 * and resolve to Object.prototype.toString instead of a route.
 */
export function toEventRegistrationFormType(value: unknown): EventRegistrationFormType {
  return typeof value === 'string' && FORM_ROUTES.has(value as EventRegistrationFormType)
    ? (value as EventRegistrationFormType)
    : DEFAULT_EVENT_REGISTRATION_FORM;
}

/** The route the "Enroll Now" button should navigate to for the given form. */
export function getEventRegistrationRoute(value: unknown): string {
  return FORM_ROUTES.get(toEventRegistrationFormType(value))!;
}
