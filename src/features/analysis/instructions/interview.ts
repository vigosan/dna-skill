import type { InterviewQuestion } from "./conflicts";

export type Answer = number | null;

export function resolveInterview(questions: InterviewQuestion[], answers: Answer[]) {
  const answered = questions.flatMap((question, i) => {
    const choice = answers[i];
    return choice === null || choice === undefined ? [] : [{ question, option: question.options[choice] }];
  });

  return {
    confirmedPreferences: answered.map(({ question, option }) => ({ statement: `${question.topic}: ${option}`, source: "interview" })),
    uncertainties: questions
      .filter((_, i) => answers[i] === null || answers[i] === undefined)
      .map(({ topic, question }) => ({ topic, suggestedQuestion: question })),
    settledRules: answered.flatMap(({ question }) => question.rules),
  };
}

export function parseAnswer(input: string, question: InterviewQuestion): Answer | undefined {
  const trimmed = input.trim();
  if (trimmed === "") return null;
  if (!/^\d+$/.test(trimmed)) return undefined;
  const choice = Number(trimmed) - 1;
  return choice >= 0 && choice < question.options.length ? choice : undefined;
}
