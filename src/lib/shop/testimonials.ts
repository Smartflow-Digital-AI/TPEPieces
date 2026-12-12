/**
 * Customer testimonials.
 *
 * PLACEHOLDER CONTENT. These are written examples showing how the section
 * renders — they are not real customers and must be replaced with genuine,
 * attributable reviews before launch.
 *
 * Publishing invented reviews as though they were real is prohibited
 * conduct under section 41 of the Consumer Protection Act (false,
 * misleading or deceptive representations), so this is not a detail to
 * leave for later.
 */

export interface Testimonial {
  name: string;
  city: string;
  stars: number;
  quote: string;
  product?: string;
}

export const TESTIMONIALS: Testimonial[] = [
  {
    name: "Example review",
    city: "Replace before launch",
    stars: 5,
    quote:
      "Placeholder text showing how a short customer review sits in this layout.",
  },
  {
    name: "Example review",
    city: "Replace before launch",
    stars: 5,
    quote:
      "A second placeholder, slightly longer, so the row shows how uneven quote lengths line up against one another.",
  },
  {
    name: "Example review",
    city: "Replace before launch",
    stars: 4,
    quote:
      "A third placeholder at four stars, so the star row is visible at less than full marks.",
  },
];

/** True while the list is still placeholder content. Drives the warning. */
export const TESTIMONIALS_ARE_PLACEHOLDER = true;
