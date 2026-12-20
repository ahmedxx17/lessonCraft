export function publicUser(user) {
  return {
    email: user.email,
    profile: {
      name: user.profile.name,
      email: user.email,
      school: user.profile.school,
      subject: user.profile.subject,
      grade: user.profile.grade,
      duration: user.profile.duration,
    },
  };
}

export function publicOutline(outline) {
  return {
    id: String(outline._id),
    title: outline.title,
    grade: outline.grade,
    subject: outline.subject,
    subtopics: outline.subtopics,
    duration: outline.duration,
    instructions: outline.instructions,
    createdAt: outline.createdAt,
    objectives: outline.objectives,
    materials: outline.materials,
    sections: outline.sections,
    assessment: outline.assessment,
    homework: outline.homework,
  };
}