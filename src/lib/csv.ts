import type { Player, SkillLevel, Gender, CourtMatch } from "./types";

function normalizeSkill(value: string): SkillLevel | null {
  const v = value.trim().toLowerCase();
  if (v.startsWith("beg") || v === "b" || v === "1") return "beginner";
  if (v.startsWith("int") || v === "i" || v === "2") return "intermediate";
  if (v.startsWith("adv") || v === "a" || v === "3") return "advanced";
  return null;
}

function normalizeGender(value: string): Gender | null {
  const v = value.trim().toLowerCase();
  if (v === "m" || v === "male" || v === "man") return "male";
  if (v === "f" || v === "female" || v === "woman" || v === "w") return "female";
  return null;
}

function parseCSVLine(line: string): string[] {
  const result: string[] = [];
  let current = "";
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      inQuotes = !inQuotes;
    } else if (ch === "," && !inQuotes) {
      result.push(current.trim());
      current = "";
    } else {
      current += ch;
    }
  }
  result.push(current.trim());
  return result;
}

export function parseReclubCSV(text: string): Omit<Player, "checkedIn">[] {
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length < 2) return [];

  const header = parseCSVLine(lines[0]).map((h) => h.toLowerCase());
  const nameIdx = header.findIndex(
    (h) => h.includes("name") || h === "player" || h === "member"
  );
  const skillIdx = header.findIndex(
    (h) =>
      h.includes("skill") ||
      h.includes("level") ||
      h.includes("tier") ||
      h.includes("rating")
  );
  const genderIdx = header.findIndex(
    (h) => h.includes("gender") || h === "sex" || h === "m/f"
  );

  const players: Omit<Player, "checkedIn">[] = [];

  for (let i = 1; i < lines.length; i++) {
    const cols = parseCSVLine(lines[i]);
    const name =
      nameIdx >= 0 ? cols[nameIdx] : cols[0];
    if (!name) continue;

    const skillRaw = skillIdx >= 0 ? cols[skillIdx] : "";
    const genderRaw = genderIdx >= 0 ? cols[genderIdx] : "";

    players.push({
      id: `import-${Date.now()}-${i}`,
      name,
      skill: normalizeSkill(skillRaw) ?? "intermediate",
      gender: normalizeGender(genderRaw) ?? "male",
    });
  }

  return players;
}

export function exportSessionCSV(
  players: Player[],
  courts: CourtMatch[],
  roundNumber: number,
  playerMap: Map<string, Player>
): string {
  const lines = [
    "Round,Court,Player,Skill,Gender,Team,Winner",
  ];

  courts.forEach((court) => {
    const winnerLabel =
      court.winner === "team1"
        ? "Team 1"
        : court.winner === "team2"
          ? "Team 2"
          : "";
    const rows: { ids: string[]; team: string }[] = [
      { ids: [...court.team1], team: "Team 1" },
      { ids: [...court.team2], team: "Team 2" },
    ];
    rows.forEach(({ ids, team }) => {
      ids.forEach((id) => {
        const p = playerMap.get(id) ?? players.find((x) => x.id === id);
        if (!p) return;
        const isWinner =
          (court.winner === "team1" && team === "Team 1") ||
          (court.winner === "team2" && team === "Team 2");
        lines.push(
          [
            roundNumber,
            court.courtId,
            `"${p.name}"`,
            p.skill,
            p.gender,
            team,
            isWinner ? "Yes" : "",
          ].join(",")
        );
      });
    });
    if (winnerLabel && court.winner) {
      lines.push(
        [
          roundNumber,
          court.courtId,
          `"Winner: ${winnerLabel}"`,
          "",
          "",
          "",
          "Yes",
        ].join(",")
      );
    }
  });

  const onCourt = new Set(
    courts.flatMap((c) => [...c.team1, ...c.team2])
  );
  players.forEach((p) => {
    if (onCourt.has(p.id)) return;
    let status = "Roster";
    if (p.checkedIn) status = "Waitlist";
    lines.push(
      [
        roundNumber,
        "",
        `"${p.name}"`,
        p.skill,
        p.gender,
        status,
        "",
      ].join(",")
    );
  });

  return lines.join("\n");
}

export function downloadFile(
  filename: string,
  content: string,
  mime = "text/csv;charset=utf-8;"
): void {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function downloadCSV(filename: string, content: string): void {
  downloadFile(filename, content);
}
