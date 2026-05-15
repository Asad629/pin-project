interface ExternalRequestEmailData {
  heading: string;
  details: { label: string; value: string }[];
  message: string;
}

export function externalRequestEmail({
  heading,
  details,
  message,
}: ExternalRequestEmailData): string {
  const rows = details
    .map(
      (d) =>
        `<tr><td style="padding:4px 0;font-size:13px;color:#888;width:100px;vertical-align:top">${d.label}</td><td style="padding:4px 0;font-size:14px;color:#1a1a1a;vertical-align:top">${d.value}</td></tr>`,
    )
    .join("");

  return `<div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;max-width:480px;margin:0 auto;padding:32px 24px"><h1 style="font-size:22px;font-weight:600;color:#1a1a1a;margin:0 0 20px">${heading}</h1><div style="background:#f5f5f7;border-radius:12px;padding:16px 20px;margin:0 0 20px"><table role="presentation" cellpadding="0" cellspacing="0" style="width:100%">${rows}</table></div><p style="font-size:14px;color:#4a4a4a;line-height:1.6;margin:0 0 24px">${message}</p><p style="font-size:12px;color:#aaa;margin:0">— Pin</p></div>`;
}
