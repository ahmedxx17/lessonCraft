import { textbookChoices } from './textbookChoices.js';

const sampleCurriculum = {
  9: {
    Biology: {
      'Cell structure and function': [
        'Plant and animal cells',
        'Cell organelles',
        'Specialized cells',
      ],
      Biodiversity: ['Classification of organisms', 'The five kingdoms', 'Conservation'],
    },
    Chemistry: {
      'Atomic structure': [
        'Subatomic particles',
        'Atomic and mass numbers',
        'Electronic configuration',
      ],
      'States of matter': ['Particle arrangement', 'Changes of state', 'Diffusion'],
    },
    Physics: {
      'Motion and force': [
        'Distance and displacement',
        'Speed and velocity',
        'Acceleration',
      ],
      'Work and energy': [
        'Work done',
        'Kinetic and potential energy',
        'Conservation of energy',
      ],
    },
    Mathematics: {
      'Linear equations': [
        'Solving equations',
        'Graphing straight lines',
        'Word problems',
      ],
      'Number systems': [
        'Rational and irrational numbers',
        'Real numbers',
        'Laws of exponents',
      ],
    },
    English: {
      'Reading comprehension': [
        'Finding the main idea',
        'Making inferences',
        'Evidence from a text',
      ],
      'Paragraph writing': [
        'Topic sentences',
        'Supporting details',
        'Concluding sentences',
      ],
    },
  },
  10: {
    Biology: {
      Photosynthesis: [
        'The process of photosynthesis',
        'The role of chlorophyll',
        'Factors affecting photosynthesis',
      ],
      'Human respiration': [
        'The respiratory system',
        'Gas exchange',
        'Aerobic and anaerobic respiration',
      ],
    },
    Chemistry: {
      'Chemical reactions': [
        'Types of reactions',
        'Balancing equations',
        'Rates of reaction',
      ],
      'Acids, bases, and salts': [
        'Properties of acids and bases',
        'The pH scale',
        'Neutralization',
      ],
    },
    Physics: {
      'Electric circuits': [
        'Current and voltage',
        'Resistance and Ohm’s law',
        'Series and parallel circuits',
      ],
      'Light and optics': ['Reflection', 'Refraction', 'Lenses'],
    },
    Mathematics: {
      'Quadratic equations': [
        'Factoring quadratics',
        'The quadratic formula',
        'Solving word problems',
      ],
      Trigonometry: [
        'Trigonometric ratios',
        'Finding missing sides',
        'Angles of elevation',
      ],
    },
    English: {
      'Persuasive writing': [
        'Building an argument',
        'Evidence and reasoning',
        'Counterarguments',
      ],
      'Poetry analysis': ['Imagery and figurative language', 'Tone and mood', 'Theme'],
    },
  },
};

// Keep existing choices available for outlines saved before the textbook titles were added.
export const curriculum = Object.fromEntries(
  Object.entries(sampleCurriculum).map(([grade, subjects]) => [
    grade,
    Object.fromEntries(Object.entries(subjects).map(([subject, topics]) => [
      subject,
      { ...textbookChoices[grade]?.[subject], ...topics },
    ])),
  ]),
);

export const subjectColors = {
  Biology: 'green',
  Chemistry: 'amber',
  Physics: 'blue',
  Mathematics: 'purple',
  English: 'rose',
};

export { subjects } from '../../shared/lessonChoices.js';
