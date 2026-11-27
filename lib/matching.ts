// Transparent rule-based matching engine that strictly separates
// confirmed eligibility checks from skill/interest relevance scoring.

export interface MatchableOpportunity {
  id: string;
  category: string;
  domain: string;
  requiredSkills: string[];
  eligibilityConfirmed: boolean;
  eligibleYears: string[];
  eligibleDepartments: string[];
  experienceLevel: string;
  mode: string;
  location: string;
  registrationDeadlineAt: string;
}

export interface MatchableProfile {
  department: string;
  academicYear: string;
  skills: string[];
  interests: string[];
  preferredDomains: string[];
  experienceLevel: string;
  preferredTypes: string[];
  preferredMode: string;
  preferredLocation: string;
}

export type EligibilityStatus = "eligible" | "ineligible" | "verify_unknown";

export interface MatchEvaluation {
  eligibilityStatus: EligibilityStatus;
  eligibilityNote: string;
  score: number; // 0..100
  reasons: string[];
}

function norm(s: string): string {
  return s.trim().toLowerCase();
}

export function evaluateOpportunityMatch(
  opp: MatchableOpportunity,
  profile: MatchableProfile | null
): MatchEvaluation {
  if (!profile) {
    return {
      eligibilityStatus: opp.eligibilityConfirmed ? "eligible" : "verify_unknown",
      eligibilityNote: opp.eligibilityConfirmed
        ? "Sign in and complete your student profile for personalized matching."
        : "Eligibility details need verification on the official source.",
      score: 50,
      reasons: [],
    };
  }

  const reasons: string[] = [];
  let eligibilityStatus: EligibilityStatus = "verify_unknown";
  let eligibilityNote =
    "Eligibility criteria are not fully specified — verify on the official source before applying.";

  const hasYearRules = opp.eligibleYears.length > 0;
  const hasDeptRules = opp.eligibleDepartments.length > 0;

  if (opp.eligibilityConfirmed) {
    const yearMatches =
      !hasYearRules ||
      opp.eligibleYears.some(
        (y) => norm(y) === "all" || norm(y) === norm(profile.academicYear)
      );
    const deptMatches =
      !hasDeptRules ||
      opp.eligibleDepartments.some(
        (d) =>
          norm(d) === "all" ||
          norm(profile.department).includes(norm(d)) ||
          norm(d).includes(norm(profile.department))
      );

    if (yearMatches && deptMatches) {
      eligibilityStatus = "eligible";
      eligibilityNote = hasYearRules
        ? `Confirmed eligible for ${profile.academicYear}`
        : "Confirmed open to your academic profile";
      if (hasYearRules) {
        reasons.push(`Open to ${profile.academicYear} students`);
      }
    } else {
      eligibilityStatus = "ineligible";
      eligibilityNote = !yearMatches
        ? `Restricted to: ${opp.eligibleYears.join(", ")}`
        : `Restricted to departments: ${opp.eligibleDepartments.join(", ")}`;
    }
  } else {
    // Unspecified / unconfirmed eligibility is NEVER assumed to qualify
    eligibilityStatus = "verify_unknown";
    if (
      hasYearRules &&
      !opp.eligibleYears.some(
        (y) => norm(y) === "all" || norm(y) === norm(profile.academicYear)
      )
    ) {
      eligibilityStatus = "ineligible";
      eligibilityNote = `Listed for ${opp.eligibleYears.join(", ")} (verify source)`;
    }
  }

  // Skill overlap (up to 45 pts)
  let score = 20;
  const profileSkills = new Set(profile.skills.map(norm));
  const matchedSkills = opp.requiredSkills.filter((sk) =>
    profileSkills.has(norm(sk))
  );
  if (matchedSkills.length > 0) {
    score += Math.min(45, matchedSkills.length * 15);
    reasons.push(`Matches your ${matchedSkills.slice(0, 3).join(", ")} skills`);
  }

  // Domain & interest overlap (up to 20 pts)
  const interestsAndDomains = [
    ...profile.interests,
    ...profile.preferredDomains,
  ].map(norm);
  const oppDomain = norm(opp.domain);
  if (
    interestsAndDomains.some(
      (i) => i && (oppDomain.includes(i) || i.includes(oppDomain))
    )
  ) {
    score += 20;
    reasons.push(`Matches ${opp.domain} interest`);
  }

  // Preferred category (up to 10 pts)
  if (
    profile.preferredTypes.length === 0 ||
    profile.preferredTypes.map(norm).includes(norm(opp.category))
  ) {
    score += 10;
    if (profile.preferredTypes.length > 0) {
      reasons.push(`Matches ${opp.category} preference`);
    }
  }

  // Mode preference (up to 5 pts)
  if (
    profile.preferredMode === "Any" ||
    norm(profile.preferredMode) === norm(opp.mode)
  ) {
    score += 5;
    if (profile.preferredMode !== "Any") {
      reasons.push(`Matches ${opp.mode} mode`);
    }
  }

  if (eligibilityStatus === "ineligible") {
    score = Math.min(score, 25);
  }

  return {
    eligibilityStatus,
    eligibilityNote,
    score: Math.max(0, Math.min(100, score)),
    reasons,
  };
}
