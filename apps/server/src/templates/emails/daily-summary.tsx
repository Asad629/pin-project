import {
  Body,
  Column,
  Container,
  Head,
  Heading,
  Html,
  Link,
  Preview,
  Row,
  Section,
  Text,
} from "@react-email/components";

const C = {
  green: { medium: "#2E7D33", light: "#E8F5E8", complete: "#4ad969" },
  blue: { medium: "#0073FF", light: "#E5F1FF" },
  orange: { medium: "#F97316", light: "#FFF3E0" },
  purple: { medium: "#8B5CF6" },
  gray: {
    darkest: "#1E1F21",
    darker: "#50555c",
    dark: "#666666",
    medium: "#8E8E93",
    light: "#dedede",
    lightest: "#F9FAFB",
    background: "#F2F2F7",
  },
};

interface PinCardData {
  title: string;
  departmentName: string;
  departmentColor: string;
  locationName?: string;
  completedByName?: string;
  isRecurring: boolean;
}

interface TeamMemberData {
  name: string;
  departmentName: string;
  departmentColor: string;
  pinsCompleted: number;
  totalTimeLoggedMinutes: number;
}

export interface DailySummaryEmailProps {
  date: string;
  orgName: string;
  webUrl: string;
  unsubscribeUrl?: string;
  summary: {
    pinsCompleted: number;
    pinsCreated: number;
    activeTeamMembers: number;
    totalTimeLoggedMinutes: number;
  };
  completedPins: PinCardData[];
  createdPins: PinCardData[];
  teamActivity: TeamMemberData[];
}

function formatTime(totalMinutes: number): string {
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (hours === 0) return `${minutes}m`;
  if (minutes === 0) return `${hours}h`;
  return `${hours}h ${minutes}m`;
}

function truncate(str: string, maxLength: number): string {
  if (str.length <= maxLength) return str;
  return str.slice(0, maxLength - 3) + "...";
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }
  return name.slice(0, 2).toUpperCase();
}

function StatCard({
  value,
  label,
  bgColor,
  textColor,
  isLeftCol,
}: {
  value: string;
  label: string;
  bgColor: string;
  textColor: string;
  isLeftCol: boolean;
}) {
  return (
    <td
      width="50%"
      valign="top"
      style={{ padding: isLeftCol ? "0 5px 10px 0" : "0 0 10px 5px" }}
    >
      <table
        role="presentation"
        cellSpacing={0}
        cellPadding={0}
        border={0}
        width="100%"
        style={{ backgroundColor: bgColor, borderRadius: "12px" }}
      >
        <tr>
          <td style={{ padding: "14px" }}>
            <div
              style={{
                fontSize: "22px",
                fontWeight: 700,
                color: textColor,
                lineHeight: "1.1",
              }}
            >
              {value}
            </div>
            <div
              style={{
                fontSize: "12px",
                fontWeight: 500,
                color: C.gray.darker,
                marginTop: "2px",
              }}
            >
              {label}
            </div>
          </td>
        </tr>
      </table>
    </td>
  );
}

function CompactPinCard({
  pin,
  showCompleted,
}: {
  pin: PinCardData;
  showCompleted: boolean;
}) {
  const initials = getInitials(pin.departmentName);
  return (
    <tr>
      <td style={{ padding: "4px 28px" }}>
        <table
          role="presentation"
          cellSpacing={0}
          cellPadding={0}
          border={0}
          width="100%"
          style={{
            backgroundColor: "#FFFFFF",
            borderRadius: "8px",
          }}
        >
          <tr>
            <td
              width="48"
              style={{ padding: "12px 0 12px 12px", verticalAlign: "top" }}
            >
              <div
                style={{
                  width: "36px",
                  height: "36px",
                  backgroundColor: pin.departmentColor || C.gray.medium,
                  borderRadius: "50%",
                  textAlign: "center" as const,
                  lineHeight: "36px",
                  fontSize: "13px",
                  fontWeight: 700,
                  color: "#FFFFFF",
                }}
              >
                {initials}
              </div>
            </td>
            <td
              style={{
                padding: "12px 6px 12px 10px",
                verticalAlign: "top",
              }}
            >
              <div
                style={{
                  fontSize: "14px",
                  fontWeight: 500,
                  color: C.gray.darkest,
                  lineHeight: "1.3",
                }}
              >
                {truncate(pin.title, 45)}
              </div>
              {pin.locationName && (
                <div
                  style={{
                    fontSize: "12px",
                    color: C.gray.medium,
                    marginTop: "2px",
                  }}
                >
                  {truncate(pin.locationName, 40)}
                </div>
              )}
              {showCompleted && pin.completedByName && (
                <div style={{ marginTop: "4px" }}>
                  <span
                    style={{
                      display: "inline-block",
                      width: "14px",
                      height: "14px",
                      backgroundColor: C.green.complete,
                      borderRadius: "50%",
                      textAlign: "center" as const,
                      lineHeight: "14px",
                      fontSize: "8px",
                      color: "#fff",
                      verticalAlign: "middle",
                    }}
                  >
                    &#10003;
                  </span>
                  <span
                    style={{
                      fontSize: "11px",
                      color: C.green.complete,
                      fontWeight: 500,
                      verticalAlign: "middle",
                    }}
                  >
                    &nbsp;{pin.completedByName}
                  </span>
                </div>
              )}
            </td>
            {(pin.isRecurring || (showCompleted && pin.completedByName)) && (
              <td
                width="44"
                align="right"
                style={{
                  padding: "12px 12px 12px 0",
                  verticalAlign: "middle",
                  whiteSpace: "nowrap" as const,
                }}
              >
                {pin.isRecurring && (
                  <span
                    style={{
                      color: C.purple.medium,
                      fontSize: "15px",
                      verticalAlign: "middle",
                      marginRight: showCompleted ? "6px" : "0",
                    }}
                  >
                    &#8635;
                  </span>
                )}
                {showCompleted && (
                  <div
                    style={{
                      display: "inline-block",
                      width: "20px",
                      height: "20px",
                      backgroundColor: C.green.complete,
                      borderRadius: "50%",
                      textAlign: "center" as const,
                      lineHeight: "20px",
                      fontSize: "11px",
                      color: "#fff",
                      verticalAlign: "middle",
                    }}
                  >
                    &#10003;
                  </div>
                )}
              </td>
            )}
          </tr>
        </table>
      </td>
    </tr>
  );
}

function SectionHeader({
  iconColor,
  iconChar,
  title,
  count,
}: {
  iconColor: string;
  iconChar: string;
  title: string;
  count: number;
}) {
  return (
    <Section style={{ padding: "16px 28px 8px 28px" }}>
      <table
        role="presentation"
        cellSpacing={0}
        cellPadding={0}
        border={0}
        width="100%"
      >
        <tr>
          <td style={{ verticalAlign: "middle" }}>
            <span
              style={{
                display: "inline-block",
                width: "20px",
                height: "20px",
                backgroundColor: iconColor,
                borderRadius: "50%",
                textAlign: "center" as const,
                lineHeight: "20px",
                fontSize: "11px",
                color: "#fff",
                verticalAlign: "middle",
              }}
            >
              {iconChar}
            </span>
            <span
              style={{
                fontSize: "17px",
                fontWeight: 700,
                color: C.gray.darkest,
                verticalAlign: "middle",
              }}
            >
              &nbsp;&nbsp;{title}
            </span>
          </td>
          <td align="right" style={{ verticalAlign: "middle" }}>
            <span
              style={{
                display: "inline-block",
                backgroundColor: C.gray.light,
                borderRadius: "12px",
                padding: "3px 10px",
                fontSize: "13px",
                fontWeight: 700,
                color: C.gray.darker,
              }}
            >
              {count}
            </span>
          </td>
        </tr>
      </table>
    </Section>
  );
}

function TeamActivityRow({
  member,
  isLast,
}: {
  member: TeamMemberData;
  isLast: boolean;
}) {
  const initials = getInitials(member.name);
  return (
    <tr>
      <td
        style={{
          padding: "8px 12px",
          borderBottom: isLast ? undefined : `1px solid ${C.gray.lightest}`,
        }}
      >
        <table
          role="presentation"
          cellSpacing={0}
          cellPadding={0}
          border={0}
          width="100%"
        >
          <tr>
            <td width="36" style={{ verticalAlign: "middle" }}>
              <div
                style={{
                  width: "28px",
                  height: "28px",
                  backgroundColor: member.departmentColor || C.gray.darker,
                  borderRadius: "50%",
                  textAlign: "center" as const,
                  lineHeight: "28px",
                  fontSize: "10px",
                  fontWeight: 700,
                  color: "#FFFFFF",
                }}
              >
                {initials}
              </div>
            </td>
            <td style={{ verticalAlign: "middle" }}>
              <div
                style={{
                  fontSize: "13px",
                  fontWeight: 500,
                  color: C.gray.darkest,
                  lineHeight: "1.3",
                }}
              >
                {truncate(member.name, 25)}
              </div>
              <div
                style={{
                  fontSize: "11px",
                  color: C.gray.dark,
                  marginTop: "1px",
                }}
              >
                {truncate(member.departmentName, 25)}
              </div>
            </td>
            <td
              align="right"
              style={{ verticalAlign: "middle", whiteSpace: "nowrap" as const }}
            >
              <span
                style={{
                  display: "inline-block",
                  width: "13px",
                  height: "13px",
                  backgroundColor: C.green.medium,
                  borderRadius: "50%",
                  textAlign: "center" as const,
                  lineHeight: "13px",
                  fontSize: "8px",
                  color: "#fff",
                  verticalAlign: "middle",
                }}
              >
                &#10003;
              </span>
              <span
                style={{
                  fontSize: "12px",
                  fontWeight: 600,
                  color: C.gray.darker,
                  verticalAlign: "middle",
                }}
              >
                &nbsp;{member.pinsCompleted}
              </span>
              <span
                style={{
                  color: C.gray.light,
                  verticalAlign: "middle",
                  margin: "0 6px",
                }}
              >
                &middot;
              </span>
              <span
                style={{
                  display: "inline-block",
                  width: "13px",
                  height: "13px",
                  border: `1.5px solid ${C.orange.medium}`,
                  borderRadius: "50%",
                  verticalAlign: "middle",
                }}
              />
              <span
                style={{
                  fontSize: "12px",
                  fontWeight: 600,
                  color: C.gray.darker,
                  verticalAlign: "middle",
                }}
              >
                &nbsp;{formatTime(member.totalTimeLoggedMinutes)}
              </span>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  );
}

export function DailySummaryEmail({
  date,
  orgName,
  webUrl,
  unsubscribeUrl,
  summary,
  completedPins,
  createdPins,
  teamActivity,
}: DailySummaryEmailProps) {
  const timeFormatted = formatTime(summary.totalTimeLoggedMinutes);
  const previewText = `${date} — ${summary.pinsCompleted} completed, ${summary.pinsCreated} created, ${timeFormatted} logged`;
  const displayedCompleted = completedPins.slice(0, 5);
  const displayedCreated = createdPins.slice(0, 5);
  const displayedTeam = teamActivity.slice(0, 10);

  return (
    <Html lang="en">
      <Head />
      <Preview>{previewText}</Preview>
      <Body
        style={{
          margin: 0,
          padding: 0,
          backgroundColor: C.gray.background,
          fontFamily:
            "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
        }}
      >
        <Container
          style={{
            maxWidth: "600px",
            margin: "0 auto",
            padding: "24px 16px",
          }}
        >
          <Section
            style={{
              backgroundColor: "#FFFFFF",
              borderRadius: "16px",
              overflow: "hidden",
            }}
          >
            {/* Header */}
            <Row style={{ padding: "24px 28px 0 28px" }}>
              <Column>
                <Text
                  style={{
                    margin: 0,
                    fontSize: "20px",
                    fontWeight: 700,
                    color: C.gray.darkest,
                    letterSpacing: "-0.3px",
                  }}
                >
                  Pin
                </Text>
              </Column>
              <Column align="right">
                <Text
                  style={{
                    margin: 0,
                    fontSize: "12px",
                    color: C.gray.medium,
                  }}
                >
                  {orgName}
                </Text>
              </Column>
            </Row>

            {/* Title */}
            <Section style={{ padding: "20px 28px 4px 28px" }}>
              <Heading
                as="h1"
                style={{
                  margin: 0,
                  fontSize: "20px",
                  fontWeight: 700,
                  color: C.gray.darkest,
                }}
              >
                Yesterday's Summary
              </Heading>
              <Text
                style={{
                  margin: "4px 0 0 0",
                  fontSize: "15px",
                  color: C.gray.dark,
                }}
              >
                {date}
              </Text>
            </Section>

            {/* Stat Cards Row 1 */}
            <Section style={{ padding: "16px 28px 0 28px" }}>
              <table
                role="presentation"
                cellSpacing={0}
                cellPadding={0}
                border={0}
                width="100%"
              >
                <tr>
                  <StatCard
                    value={String(summary.pinsCompleted)}
                    label="Pins Completed"
                    bgColor={C.green.light}
                    textColor={C.green.medium}
                    isLeftCol={true}
                  />
                  <StatCard
                    value={String(summary.pinsCreated)}
                    label="Pins Created"
                    bgColor={C.blue.light}
                    textColor={C.blue.medium}
                    isLeftCol={false}
                  />
                </tr>
              </table>
            </Section>

            {/* Stat Cards Row 2 */}
            <Section style={{ padding: "0 28px 0 28px" }}>
              <table
                role="presentation"
                cellSpacing={0}
                cellPadding={0}
                border={0}
                width="100%"
              >
                <tr>
                  <StatCard
                    value={String(summary.activeTeamMembers)}
                    label="Active Members"
                    bgColor={C.gray.lightest}
                    textColor={C.gray.darkest}
                    isLeftCol={true}
                  />
                  <StatCard
                    value={timeFormatted}
                    label="Time Logged"
                    bgColor={C.orange.light}
                    textColor={C.orange.medium}
                    isLeftCol={false}
                  />
                </tr>
              </table>
            </Section>

            {/* Completed Section */}
            {displayedCompleted.length > 0 && (
              <>
                <SectionHeader
                  iconColor={C.green.medium}
                  iconChar="&#10003;"
                  title="Completed"
                  count={summary.pinsCompleted}
                />
                <table
                  role="presentation"
                  cellSpacing={0}
                  cellPadding={0}
                  border={0}
                  width="100%"
                >
                  {displayedCompleted.map((pin, i) => (
                    <CompactPinCard key={i} pin={pin} showCompleted={true} />
                  ))}
                </table>
                {summary.pinsCompleted > 5 && (
                  <Section
                    style={{
                      padding: "10px 28px 4px 28px",
                      textAlign: "center" as const,
                    }}
                  >
                    <Link
                      href={`${webUrl}/overview/daily-summary`}
                      style={{
                        fontSize: "12px",
                        color: C.blue.medium,
                        fontWeight: 500,
                        textDecoration: "none",
                      }}
                    >
                      View all {summary.pinsCompleted} completed pins &rarr;
                    </Link>
                  </Section>
                )}
              </>
            )}

            {/* Team Activity Section */}
            {displayedTeam.length > 0 && (
              <>
                <SectionHeader
                  iconColor={C.gray.darkest}
                  iconChar="&#128101;"
                  title="Team Activity"
                  count={displayedTeam.length}
                />
                <Section style={{ padding: "0 28px" }}>
                  <table
                    role="presentation"
                    cellSpacing={0}
                    cellPadding={0}
                    border={0}
                    width="100%"
                    style={{
                      backgroundColor: "#FFFFFF",
                      borderRadius: "8px",
                    }}
                  >
                    {displayedTeam.map((member, i) => (
                      <TeamActivityRow
                        key={i}
                        member={member}
                        isLast={i === displayedTeam.length - 1}
                      />
                    ))}
                  </table>
                </Section>
              </>
            )}

            {/* Created Section */}
            {displayedCreated.length > 0 && (
              <>
                <SectionHeader
                  iconColor={C.blue.medium}
                  iconChar="+"
                  title="Created"
                  count={summary.pinsCreated}
                />
                <table
                  role="presentation"
                  cellSpacing={0}
                  cellPadding={0}
                  border={0}
                  width="100%"
                >
                  {displayedCreated.map((pin, i) => (
                    <CompactPinCard key={i} pin={pin} showCompleted={false} />
                  ))}
                </table>
                {summary.pinsCreated > 5 && (
                  <Section
                    style={{
                      padding: "10px 28px 4px 28px",
                      textAlign: "center" as const,
                    }}
                  >
                    <Link
                      href={`${webUrl}/overview/daily-summary`}
                      style={{
                        fontSize: "12px",
                        color: C.blue.medium,
                        fontWeight: 500,
                        textDecoration: "none",
                      }}
                    >
                      View all {summary.pinsCreated} created pins &rarr;
                    </Link>
                  </Section>
                )}
              </>
            )}

            {/* Footer */}
            <Section
              style={{
                backgroundColor: C.gray.lightest,
                padding: "18px 28px",
                borderTop: `1px solid ${C.gray.background}`,
                textAlign: "center" as const,
              }}
            >
              <Link
                href={`${webUrl}/overview/daily-summary`}
                style={{
                  display: "inline-block",
                  backgroundColor: C.green.medium,
                  color: "#FFFFFF",
                  fontSize: "14px",
                  fontWeight: 600,
                  textDecoration: "none",
                  padding: "12px 32px",
                  borderRadius: "10px",
                }}
              >
                Open in Pin
              </Link>
              <Text
                style={{
                  margin: "14px 0 4px 0",
                  fontSize: "11px",
                  color: C.gray.medium,
                  lineHeight: "1.5",
                  textAlign: "center" as const,
                }}
              >
                You're receiving this because you're a manager at {orgName}.
              </Text>
              {unsubscribeUrl && (
                <Text
                  style={{
                    margin: "8px 0 0 0",
                    fontSize: "11px",
                    textAlign: "center" as const,
                  }}
                >
                  <Link
                    href={unsubscribeUrl}
                    style={{
                      color: C.gray.medium,
                      textDecoration: "underline",
                    }}
                  >
                    Unsubscribe
                  </Link>
                </Text>
              )}
              <Text
                style={{
                  margin: "6px 0 0 0",
                  fontSize: "10px",
                  color: C.gray.light,
                  textAlign: "center" as const,
                }}
              >
                &copy; 2026 Pin
              </Text>
            </Section>
          </Section>
        </Container>
      </Body>
    </Html>
  );
}
