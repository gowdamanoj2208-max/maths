import type { MathChallenge } from "../data/cases";

export type ValidationResult = {
  valid: boolean;
  errors: string[];
  warnings: string[];
};
const entityTypes = new Set([
  "Suspect",
  "Witness",
  "Evidence",
  "Location",
  "Event",
  "Document",
  "Message",
  "Object",
  "Account",
]);
const evidenceTypes = new Set(["Evidence", "Document", "Message", "Object"]);
const challengeKinds = new Set([
  "walk-count",
  "shortest-path",
  "direct-link",
  "component-count",
  "matrix-rank",
  "centrality-rank",
  "matrix-difference",
]);

function cyclic(graph: Map<string, string[]>): boolean {
  const visiting = new Set<string>(),
    done = new Set<string>();
  function visit(node: string): boolean {
    if (visiting.has(node)) return true;
    if (done.has(node)) return false;
    visiting.add(node);
    for (const next of graph.get(node) ?? []) if (visit(next)) return true;
    visiting.delete(node);
    done.add(node);
    return false;
  }
  for (const node of graph.keys()) if (visit(node)) return true;
  return false;
}

export function validateCaseData(value: unknown): ValidationResult {
  const errors: string[] = [],
    warnings: string[] = [];
  if (!value || typeof value !== "object" || Array.isArray(value))
    return { valid: false, errors: ["Case must be a JSON object."], warnings };
  const data = value as Record<string, unknown>;
  const entities = Array.isArray(data.entities)
    ? (data.entities as Record<string, unknown>[])
    : [];
  const links = Array.isArray(data.links)
    ? (data.links as Record<string, unknown>[])
    : [];
  const events = Array.isArray(data.events)
    ? (data.events as Record<string, unknown>[])
    : [];
  const interviews = Array.isArray(data.interviews)
    ? (data.interviews as Record<string, unknown>[])
    : [];
  const ids = new Set<string>(),
    entityById = new Map<string, Record<string, unknown>>();
  const invalidRef = (id: unknown) =>
    typeof id !== "string" || !entityById.has(id);
  const evidenceRef = (id: unknown) =>
    invalidRef(id) ||
    !evidenceTypes.has(String(entityById.get(String(id))?.type));
  const refs = (
    value: unknown,
    label: string,
    isInvalid: (id: unknown) => boolean,
  ) => {
    if (value === undefined) return;
    if (!Array.isArray(value)) {
      errors.push(label + " must be an array of IDs.");
      return;
    }
    value.forEach((id, i) => {
      if (isInvalid(id))
        errors.push(
          label + " contains an invalid reference at position " + (i + 1) + ".",
        );
    });
  };
  if (typeof data.id !== "string" || !data.id.trim())
    errors.push("A stable case ID is required.");
  if (typeof data.title !== "string" || !data.title.trim())
    errors.push("A case title is required.");
  if (typeof data.briefing !== "string" || !data.briefing.trim())
    errors.push("A case briefing is required.");
  if (data.directed !== undefined && typeof data.directed !== "boolean")
    errors.push("Case default relationship direction must be a boolean.");
  if (typeof data.focus !== "string" || !data.focus.trim())
    warnings.push(
      "Add a short description of the mathematics used in this case.",
    );
  if (!Array.isArray(data.entities)) errors.push("Entities must be an array.");
  if (entities.length > 100) errors.push("Cases are limited to 100 entities.");
  if (links.length > 500)
    errors.push("Cases are limited to 500 relationships.");
  if (events.length > 200)
    errors.push("Cases are limited to 200 timeline events.");

  entities.forEach((entity, index) => {
    const label = "Entity " + (index + 1);
    if (!entity || typeof entity !== "object") {
      errors.push(label + " is invalid.");
      return;
    }
    const id = entity.id;
    if (typeof id !== "string" || !id.trim())
      errors.push(label + " needs an ID.");
    else if (ids.has(id)) errors.push("Duplicate identifier: " + id + ".");
    else {
      ids.add(id);
      entityById.set(id, entity);
    }
    if (typeof entity.name !== "string" || !entity.name.trim())
      errors.push(label + " needs a name.");
    if (typeof entity.description !== "string" || !entity.description.trim())
      errors.push(label + " needs a description.");
    if (typeof entity.type !== "string" || !entityTypes.has(entity.type))
      errors.push(label + " has an unsupported type.");
  });
  entities.forEach((entity, index) =>
    refs(
      entity?.unlockEvidence,
      "Entity " + (index + 1) + " unlock evidence",
      evidenceRef,
    ),
  );
  const relationshipIds = new Set<string>(),
    relationshipById = new Map<string, Record<string, unknown>>();
  links.forEach((link, index) => {
    const label = "Relationship " + (index + 1);
    if (!link || typeof link !== "object") {
      errors.push(label + " is invalid.");
      return;
    }
    if (typeof link.id !== "string" || !link.id.trim())
      errors.push(label + " needs an ID.");
    else if (relationshipIds.has(link.id) || ids.has(link.id))
      errors.push("Duplicate identifier: " + link.id + ".");
    else {
      relationshipIds.add(link.id);
      relationshipById.set(link.id, link);
      ids.add(link.id);
    }
    if (invalidRef(link.source))
      errors.push(label + " has an unknown source entity.");
    if (invalidRef(link.target))
      errors.push(label + " has an unknown target entity.");
    if (link.directed !== undefined && typeof link.directed !== "boolean")
      errors.push(label + " direction must be a boolean when specified.");
    if (link.source === link.target)
      warnings.push(
        label +
          " is a self-relationship; it contributes a diagonal matrix entry.",
      );
    if (typeof link.type !== "string" || !link.type.trim())
      errors.push(label + " needs a relationship description.");
    if (
      link.weight !== undefined &&
      (typeof link.weight !== "number" ||
        !Number.isFinite(link.weight) ||
        link.weight < 0)
    )
      errors.push(label + " has an invalid nonnegative weight.");
    if (
      typeof link.cost !== "number" ||
      !Number.isFinite(link.cost) ||
      link.cost < 0
    )
      errors.push(
        label +
          " needs an explicit finite nonnegative traversal cost, separate from relationship strength.",
      );
    refs(link.sourceEvidence, label + " evidence", evidenceRef);
  });

  const eventIds = new Set<string>(),
    eventEdges = new Map<string, string[]>();
  events.forEach((event, index) => {
    const label = "Timeline event " + (index + 1);
    if (!event || typeof event !== "object") {
      errors.push(label + " is invalid.");
      return;
    }
    const id = event.id;
    if (typeof id !== "string" || !id.trim())
      errors.push(label + " needs an ID.");
    else if (eventIds.has(id) || ids.has(id))
      errors.push("Duplicate identifier: " + id + ".");
    else {
      eventIds.add(id);
      ids.add(id);
    }
    if (
      typeof event.time !== "string" ||
      !/^([01]\d|2[0-3]):[0-5]\d$/.test(event.time)
    )
      errors.push(label + " needs a valid 24-hour HH:MM timestamp.");
    if (typeof event.title !== "string" || !event.title.trim())
      errors.push(label + " needs a title.");
    if (typeof event.description !== "string" || !event.description.trim())
      errors.push(label + " needs a source-backed description.");
    refs(event.sourceEvidence, label + " evidence", evidenceRef);
    refs(event.requiresEvidence, label + " unlock evidence", evidenceRef);
    for (const key of ["before", "after"])
      if (event[key] !== undefined && !Array.isArray(event[key]))
        errors.push(
          label + " ordering constraints must be arrays of event IDs.",
        );
    if (
      event.person !== undefined &&
      !entities.some(
        (entity) =>
          entity.name === event.person &&
          ["Suspect", "Witness"].includes(String(entity.type)),
      )
    )
      errors.push(label + " references an unknown person.");
    if (
      event.location !== undefined &&
      !entities.some(
        (entity) =>
          entity.name === event.location && entity.type === "Location",
      )
    )
      errors.push(label + " references an unknown location.");
    if (
      event.status !== undefined &&
      !["verified", "disputed"].includes(String(event.status))
    )
      errors.push(label + " has an unsupported status.");
  });
  events.forEach((event) => {
    if (typeof event.id !== "string") return;
    const before = Array.isArray(event.before) ? event.before : [],
      after = Array.isArray(event.after) ? event.after : [];
    for (const target of before) {
      if (!eventIds.has(String(target)))
        errors.push(
          "Event " + event.id + " must occur before an unknown event.",
        );
      else
        eventEdges.set(event.id, [
          ...(eventEdges.get(event.id) ?? []),
          String(target),
        ]);
    }
    for (const target of after) {
      if (!eventIds.has(String(target)))
        errors.push("Event " + event.id + " must follow an unknown event.");
      else
        eventEdges.set(String(target), [
          ...(eventEdges.get(String(target)) ?? []),
          event.id,
        ]);
    }
  });
  if (cyclic(eventEdges))
    errors.push("Timeline ordering constraints contain a cycle.");

  const people = entities.filter((entity) =>
    ["Suspect", "Witness"].includes(String(entity.type)),
  );
  const dialogueIds = new Set<string>(),
    clueDependencies = new Map<string, string[]>(),
    dialogueDependencies = new Map<string, string[]>(),
    clueRules: { required: string[]; reveals: string[] }[] = [];
  const initiallyReachable = new Set<string>();
  for (const entity of entities) {
    if (
      !entity ||
      !evidenceTypes.has(String(entity.type)) ||
      typeof entity.id !== "string"
    )
      continue;
    const required = Array.isArray(entity.unlockEvidence)
      ? entity.unlockEvidence
      : [];
    if (!required.length) initiallyReachable.add(entity.id);
    else
      clueRules.push({
        required: required.filter((id): id is string => typeof id === "string"),
        reveals: [entity.id],
      });
    for (const prerequisite of required)
      if (typeof prerequisite === "string") {
        clueDependencies.set(prerequisite, [
          ...(clueDependencies.get(prerequisite) ?? []),
          entity.id,
        ]);
      }
  }
  interviews.forEach((question, index) => {
    const label = "Interview question " + (index + 1);
    if (!question || typeof question !== "object") {
      errors.push(label + " is invalid.");
      return;
    }
    const qid = question.id;
    if (qid !== undefined && (typeof qid !== "string" || !qid.trim()))
      errors.push(label + " has an invalid ID.");
    if (typeof qid === "string" && (dialogueIds.has(qid) || ids.has(qid)))
      errors.push("Duplicate identifier: " + qid + ".");
    if (typeof qid === "string") {
      dialogueIds.add(qid);
      ids.add(qid);
    }
    if (
      typeof question.person !== "string" ||
      !people.some((person) => person.name === question.person)
    )
      errors.push(label + " must reference a suspect or witness by name.");
    if (typeof question.question !== "string" || !question.question.trim())
      errors.push(label + " needs a question.");
    if (typeof question.answer !== "string" || !question.answer.trim())
      errors.push(label + " needs an authored response.");
    refs(question.requiresEvidence, label + " unlock evidence", evidenceRef);
    refs(
      question.requiresRelationships,
      label + " unlock relationships",
      (id) =>
        typeof id !== "string" ||
        !relationshipById.has(id) ||
        relationshipById.get(id)?.verified === false ||
        relationshipById.get(id)?.hypothesis === true,
    );
    if (
      question.requiresChallenge !== undefined &&
      typeof question.requiresChallenge !== "boolean"
    )
      errors.push(label + " challenge unlock must be a boolean.");
    refs(question.revealsEvidence, label + " revealed evidence", evidenceRef);
    refs(question.contradicts, label + " contradiction evidence", evidenceRef);
    refs(
      question.presentEvidence === undefined
        ? undefined
        : [question.presentEvidence],
      label + " presented evidence",
      evidenceRef,
    );
    if (question.revealsRelationships !== undefined) {
      if (!Array.isArray(question.revealsRelationships))
        errors.push(label + " revealed relationships must be an array of IDs.");
      else
        question.revealsRelationships.forEach((id) => {
          const link =
            typeof id === "string" ? relationshipById.get(id) : undefined;
          if (!link) errors.push(label + " reveals an unknown relationship.");
          else if (link.verified === false || link.hypothesis === true)
            errors.push(
              label + " may reveal only an authored verified relationship.",
            );
        });
    }
    const required = Array.isArray(question.requiresEvidence)
      ? question.requiresEvidence
      : [];
    const revealed = Array.isArray(question.revealsEvidence)
      ? question.revealsEvidence
      : [];
    const presented =
      typeof question.presentEvidence === "string"
        ? [question.presentEvidence]
        : [];
    if (revealed.length)
      clueRules.push({
        required: [...required, ...presented].filter(
          (id): id is string => typeof id === "string",
        ),
        reveals: revealed.filter((id): id is string => typeof id === "string"),
      });
    for (const from of required)
      for (const to of revealed) {
        if (typeof from === "string" && typeof to === "string")
          clueDependencies.set(from, [
            ...(clueDependencies.get(from) ?? []),
            to,
          ]);
      }
    if (!required.length && !presented.length)
      for (const clue of revealed)
        if (typeof clue === "string") initiallyReachable.add(clue);
  });
  const dialogueById = new Map(
    interviews
      .filter(
        (question) =>
          question &&
          typeof question === "object" &&
          typeof question.id === "string",
      )
      .map((question) => [String(question.id), question]),
  );
  interviews.forEach((question, index) => {
    if (!question || typeof question !== "object") return;
    const label = "Interview question " + (index + 1);
    refs(
      question.requiresDialogue,
      label + " unlock dialogue",
      (id) => typeof id !== "string" || !dialogueById.has(id),
    );
    if (typeof question.id !== "string") return;
    const prerequisites = Array.isArray(question.requiresDialogue)
      ? question.requiresDialogue
      : [];
    for (const prerequisite of prerequisites)
      if (typeof prerequisite === "string")
        dialogueDependencies.set(prerequisite, [
          ...(dialogueDependencies.get(prerequisite) ?? []),
          question.id,
        ]);
  });
  if (cyclic(dialogueDependencies))
    errors.push("Interview unlock rules contain a circular dependency.");
  if (cyclic(clueDependencies))
    errors.push("Evidence unlock rules contain a circular dependency.");
  const reached = new Set(initiallyReachable);
  let advanced = true;
  while (advanced) {
    advanced = false;
    for (const rule of clueRules)
      if (rule.required.every((id) => reached.has(id))) {
        for (const clue of rule.reveals)
          if (!reached.has(clue)) {
            reached.add(clue);
            advanced = true;
          }
      }
  }
  for (const evidence of entities.filter((entity) =>
    evidenceTypes.has(String(entity.type)),
  )) {
    if (typeof evidence.id === "string" && !reached.has(evidence.id))
      errors.push(
        "Required clue " +
          evidence.name +
          " is unreachable from initially available records.",
      );
  }
  for (const person of people)
    if (
      !interviews.some(
        (q) =>
          q.person === person.name &&
          (!Array.isArray(q.requiresEvidence) ||
            q.requiresEvidence.length === 0),
      )
    ) {
      errors.push(
        String(person.name) +
          " needs an initial statement available without evidence.",
      );
    }
  for (const person of people)
    if (
      !interviews.some(
        (q) =>
          q.person === person.name &&
          Array.isArray(q.requiresEvidence) &&
          q.requiresEvidence.length > 0 &&
          typeof q.presentEvidence === "string",
      )
    ) {
      errors.push(
        String(person.name) + " needs an evidence-dependent follow-up question.",
      );
    }

  if (typeof data.solution !== "string" || !data.solution.trim())
    errors.push("An accepted solution is required.");
  else if (
    !people.some(
      (person) => person.name === data.solution && person.type === "Suspect",
    )
  )
    errors.push("The accepted solution must identify a suspect in this case.");
  refs(data.solutionEvidence, "Canonical solution evidence", evidenceRef);
  if (!Array.isArray(data.solutionEvidence))
    errors.push("Canonical solution evidence must be an array of IDs.");
  else if (data.solutionEvidence.length === 0)
    errors.push(
      "The canonical solution needs at least one supporting evidence record.",
    );
  if (
    typeof data.solutionExplanation !== "string" ||
    !data.solutionExplanation.trim()
  )
    errors.push("A complete solution reconstruction is required.");
  if (typeof data.motive !== "string" || !data.motive.trim())
    errors.push("A fictional motive is required for the case resolution.");

  if (!data.mathChallenge || typeof data.mathChallenge !== "object")
    errors.push("A mathematical investigation challenge is required.");
  else {
    const challenge = data.mathChallenge as MathChallenge;
    if (!challengeKinds.has(challenge.kind))
      errors.push("The mathematical challenge has an unsupported task type.");
    if (typeof challenge.question !== "string" || !challenge.question.trim())
      errors.push("The mathematical challenge needs a player-facing question.");
    if (
      [
        "walk-count",
        "shortest-path",
        "direct-link",
        "centrality-rank",
      ].includes(challenge.kind) &&
      invalidRef(challenge.source)
    )
      errors.push("The mathematical challenge needs a valid source entity.");
    if (
      ["walk-count", "shortest-path", "direct-link"].includes(challenge.kind) &&
      invalidRef(challenge.target)
    )
      errors.push("The mathematical challenge needs a valid target entity.");
    if (
      challenge.kind === "walk-count" &&
      (!Number.isInteger(challenge.exponent ?? 2) ||
        (challenge.exponent ?? 2) < 0 ||
        (challenge.exponent ?? 2) > 8)
    )
      errors.push("Walk-count exponent must be an integer from 0 through 8.");
    refs(
      challenge.requiresEvidence,
      "Mathematical challenge unlock evidence",
      evidenceRef,
    );
  }
  if (
    interviews.some(
      (question) =>
        question &&
        typeof question === "object" &&
        question.requiresChallenge === true,
    ) &&
    (!data.mathChallenge || typeof data.mathChallenge !== "object")
  )
    errors.push("A dialogue branch requires a mathematical challenge.");
  if (entities.length > 0 && !links.length)
    errors.push(
      "At least one relationship is required for the investigation graph.",
    );
  if (!events.length) errors.push("At least one timeline event is required.");
  if (!interviews.length) errors.push("At least one interview is required.");
  return { valid: errors.length === 0, errors, warnings };
}
