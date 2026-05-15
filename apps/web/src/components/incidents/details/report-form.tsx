"use client";

import { DateTimePicker } from "@/components/pins/details/components/date-time-picker";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import {
  cn,
  formatPhoneNumber,
  validateEmail,
  validatePhone,
} from "@/lib/utils";
import type { IncidentReport } from "@pin/contracts/entities";
import type {
  CreateIncidentReportRequest,
  IncidentReportPersonRequest,
  IncidentReportPersonRole,
} from "@pin/contracts/incidents";
import { Plus, Trash2 } from "lucide-react";
import { useCallback, useState } from "react";

const isValidDateString = (value: string | null | undefined): value is string =>
  !!value && !isNaN(Date.parse(value));

const PERSON_ROLES: { value: IncidentReportPersonRole; label: string }[] = [
  { value: "REPORTER", label: "Reporter" },
  { value: "INJURED_PARTY", label: "Injured Party" },
  { value: "WITNESS", label: "Witness" },
  { value: "SUSPECT", label: "Suspect" },
  { value: "OTHER", label: "Other" },
];

export function reportToFormState(report: IncidentReport) {
  return {
    incidentDetails: report.incidentDetails || "",
    timeOfIncident: isValidDateString(report.timeOfIncident)
      ? report.timeOfIncident
      : "",
    cctvFootageBookmarked: report.cctvFootageBookmarked,
    partiesNotified: report.partiesNotified || "",
    lawEnforcementNeeded: report.lawEnforcementNeeded,
    trespassNoticeIssued: report.trespassNoticeIssued,
    vehicleDescription: report.vehicleDescription || "",
    vehicleState: report.vehicleState || "",
    vehiclePlateNumber: report.vehiclePlateNumber || "",
    propertyDamageItems: report.propertyDamageItems || "",
    propertyDamageValue: report.propertyDamageValue || "",
    transportedToHospital: report.transportedToHospital,
    signedRMA: report.signedRMA,
    officerName: report.officerName || "",
    officerBadgeNumber: report.officerBadgeNumber || "",
    persons: (report.persons || []).map((p) => ({
      role: p.role,
      name: p.name,
      phone: p.phone || "",
      email: p.email || "",
      otherInformation: p.otherInformation || "",
    })),
  };
}

export function getInitialFormState() {
  return {
    incidentDetails: "",
    timeOfIncident: "",
    cctvFootageBookmarked: false,
    partiesNotified: "",
    lawEnforcementNeeded: false,
    trespassNoticeIssued: false,
    vehicleDescription: "",
    vehicleState: "",
    vehiclePlateNumber: "",
    propertyDamageItems: "",
    propertyDamageValue: "",
    transportedToHospital: false,
    signedRMA: false,
    officerName: "",
    officerBadgeNumber: "",
    persons: [] as IncidentReportPersonRequest[],
  };
}

export type FormState = ReturnType<typeof getInitialFormState>;

export function formStateToPayload(
  form: FormState,
): CreateIncidentReportRequest {
  return {
    incidentDetails: form.incidentDetails || null,
    timeOfIncident: form.timeOfIncident || null,
    cctvFootageBookmarked: form.cctvFootageBookmarked,
    partiesNotified: form.partiesNotified || null,
    lawEnforcementNeeded: form.lawEnforcementNeeded,
    trespassNoticeIssued: form.trespassNoticeIssued,
    vehicleDescription: form.vehicleDescription || null,
    vehicleState: form.vehicleState || null,
    vehiclePlateNumber: form.vehiclePlateNumber || null,
    propertyDamageItems: form.propertyDamageItems || null,
    propertyDamageValue: form.propertyDamageValue || null,
    transportedToHospital: form.transportedToHospital,
    signedRMA: form.signedRMA,
    officerName: form.officerName || null,
    officerBadgeNumber: form.officerBadgeNumber || null,
    persons: form.persons
      .filter((p) => p.name.trim())
      .map((p) => ({
        ...p,
        phone: p.phone || null,
        email: p.email || null,
        otherInformation: p.otherInformation || null,
      })),
  };
}

export function SectionHeader({ title }: { title: string }) {
  return (
    <h4 className="text-xs font-semibold text-foreground uppercase tracking-wide pt-4 mb-3">
      {title}
    </h4>
  );
}

interface ReportFormProps {
  initialData?: IncidentReport;
  onSubmit: (data: CreateIncidentReportRequest) => Promise<void>;
  onCancel: () => void;
  isLoading: boolean;
  submitLabel: string;
}

export function ReportForm({
  initialData,
  onSubmit,
  onCancel,
  isLoading,
  submitLabel,
}: ReportFormProps) {
  const [formData, setFormData] = useState<FormState>(
    initialData ? reportToFormState(initialData) : getInitialFormState(),
  );
  const [hasChanges, setHasChanges] = useState(false);
  const [validationErrors, setValidationErrors] = useState<
    Record<string, string>
  >({});

  const updateField = useCallback(
    <K extends keyof FormState>(key: K, value: FormState[K]) => {
      setFormData((prev) => ({ ...prev, [key]: value }));
      setHasChanges(true);
    },
    [],
  );

  const addPerson = useCallback(() => {
    setFormData((prev) => ({
      ...prev,
      persons: [
        ...prev.persons,
        {
          role: "WITNESS" as IncidentReportPersonRole,
          name: "",
          phone: "",
          email: "",
          otherInformation: "",
        },
      ],
    }));
    setHasChanges(true);
  }, []);

  const updatePerson = useCallback(
    (index: number, person: IncidentReportPersonRequest) => {
      setFormData((prev) => ({
        ...prev,
        persons: prev.persons.map((p, i) => (i === index ? person : p)),
      }));
      setHasChanges(true);
    },
    [],
  );

  const removePerson = useCallback((index: number) => {
    setFormData((prev) => ({
      ...prev,
      persons: prev.persons.filter((_, i) => i !== index),
    }));
    setHasChanges(true);
  }, []);

  const validateForm = (): boolean => {
    const errors: Record<string, string> = {};

    formData.persons.forEach((person, index) => {
      if (person.name.trim()) {
        if (
          person.email &&
          person.email.trim() &&
          !validateEmail(person.email)
        ) {
          errors[`person-${index}-email`] =
            "Please enter a valid email address";
        }
        if (
          person.phone &&
          person.phone.trim() &&
          !validatePhone(person.phone)
        ) {
          errors[`person-${index}-phone`] =
            "Please enter a valid phone number (10-11 digits)";
        }
      }
    });

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSave = async () => {
    if (isLoading || !hasChanges) return;

    if (!validateForm()) {
      return;
    }

    await onSubmit(formStateToPayload(formData));
  };

  return (
    <div>
      <div className="bg-surface rounded-lg border p-6 space-y-4">
        <SectionHeader title="Incident Details" />
        <div className="space-y-2">
          <Label htmlFor="incidentDetails">Incident Details</Label>
          <Textarea
            id="incidentDetails"
            placeholder="Describe the incident..."
            value={formData.incidentDetails}
            onChange={(e) => updateField("incidentDetails", e.target.value)}
            rows={4}
          />
        </div>
        <div className="space-y-2">
          <Label>Time of Incident</Label>
          <DateTimePicker
            value={
              formData.timeOfIncident ? new Date(formData.timeOfIncident) : null
            }
            onChange={(date) =>
              updateField(
                "timeOfIncident",
                date && !isNaN(date.getTime()) ? date.toISOString() : "",
              )
            }
          />
        </div>

        <SectionHeader title="Persons Involved" />
        <div className="space-y-3">
          {formData.persons.map((person, index) => (
            <div
              key={index}
              className="p-3 bg-muted/50 rounded-lg border border-border space-y-3"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-muted-foreground">
                  Person #{index + 1}
                </span>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => removePerson(index)}
                >
                  <Trash2 className="w-3.5 h-3.5 text-red-500" />
                </Button>
              </div>
              <div className="space-y-2">
                <Label>Role</Label>
                <div className="flex flex-wrap gap-1.5">
                  {PERSON_ROLES.map((r) => (
                    <button
                      key={r.value}
                      type="button"
                      onClick={() =>
                        updatePerson(index, { ...person, role: r.value })
                      }
                      className={cn(
                        "px-2.5 py-1 text-xs rounded-full border transition-colors",
                        person.role === r.value
                          ? "bg-blue-500/15 border-blue-500/30 text-blue-700 dark:text-blue-300 font-medium"
                          : "bg-surface border-border text-muted-foreground hover:border-border",
                      )}
                    >
                      {r.label}
                    </button>
                  ))}
                </div>
              </div>
              <div className="space-y-2">
                <Label>Name</Label>
                <Input
                  placeholder="Full name"
                  value={person.name}
                  onChange={(e) =>
                    updatePerson(index, { ...person, name: e.target.value })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label>Phone</Label>
                <Input
                  type="tel"
                  placeholder="(305)-488-1597"
                  value={person.phone || ""}
                  onChange={(e) => {
                    const formatted = formatPhoneNumber(e.target.value);
                    updatePerson(index, { ...person, phone: formatted });
                    const errorKey = `person-${index}-phone`;
                    if (validationErrors[errorKey]) {
                      setValidationErrors((prev) => {
                        const next = { ...prev };
                        delete next[errorKey];
                        return next;
                      });
                    }
                  }}
                  className={
                    validationErrors[`person-${index}-phone`]
                      ? "border-red-500"
                      : ""
                  }
                />
                {validationErrors[`person-${index}-phone`] && (
                  <p className="text-sm text-red-500">
                    {validationErrors[`person-${index}-phone`]}
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <Label>Email</Label>
                <Input
                  type="email"
                  placeholder="Email address"
                  value={person.email || ""}
                  onChange={(e) => {
                    updatePerson(index, { ...person, email: e.target.value });
                    const errorKey = `person-${index}-email`;
                    if (validationErrors[errorKey]) {
                      setValidationErrors((prev) => {
                        const next = { ...prev };
                        delete next[errorKey];
                        return next;
                      });
                    }
                  }}
                  className={
                    validationErrors[`person-${index}-email`]
                      ? "border-red-500"
                      : ""
                  }
                />
                {validationErrors[`person-${index}-email`] && (
                  <p className="text-sm text-red-500">
                    {validationErrors[`person-${index}-email`]}
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <Label>Other Information</Label>
                <Input
                  placeholder="Additional details"
                  value={person.otherInformation || ""}
                  onChange={(e) =>
                    updatePerson(index, {
                      ...person,
                      otherInformation: e.target.value,
                    })
                  }
                />
              </div>
            </div>
          ))}
          <Button type="button" variant="outline" size="sm" onClick={addPerson}>
            <Plus className="w-4 h-4 mr-1" />
            Add Person
          </Button>
        </div>

        <SectionHeader title="Evidence & Response" />
        <div className="flex items-center gap-2">
          <Checkbox
            id="cctvFootageBookmarked"
            checked={formData.cctvFootageBookmarked}
            onCheckedChange={(val) =>
              updateField("cctvFootageBookmarked", !!val)
            }
          />
          <Label htmlFor="cctvFootageBookmarked">CCTV Footage Bookmarked</Label>
        </div>
        <div className="space-y-2">
          <Label htmlFor="partiesNotified">Parties Notified</Label>
          <Input
            id="partiesNotified"
            placeholder="Who was notified?"
            value={formData.partiesNotified}
            onChange={(e) => updateField("partiesNotified", e.target.value)}
          />
        </div>
        <div className="flex items-center gap-2">
          <Checkbox
            id="lawEnforcementNeeded"
            checked={formData.lawEnforcementNeeded}
            onCheckedChange={(val) =>
              updateField("lawEnforcementNeeded", !!val)
            }
          />
          <Label htmlFor="lawEnforcementNeeded">Law Enforcement Needed</Label>
        </div>
        <div className="flex items-center gap-2">
          <Checkbox
            id="trespassNoticeIssued"
            checked={formData.trespassNoticeIssued}
            onCheckedChange={(val) =>
              updateField("trespassNoticeIssued", !!val)
            }
          />
          <Label htmlFor="trespassNoticeIssued">Trespass Notice Issued</Label>
        </div>

        <SectionHeader title="Vehicle Information" />
        <div className="space-y-2">
          <Label htmlFor="vehicleDescription">Vehicle Description</Label>
          <Input
            id="vehicleDescription"
            placeholder="Make, model, color..."
            value={formData.vehicleDescription}
            onChange={(e) => updateField("vehicleDescription", e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="vehicleState">Vehicle State / Province</Label>
          <Input
            id="vehicleState"
            placeholder="e.g. Ontario, California"
            value={formData.vehicleState}
            onChange={(e) => updateField("vehicleState", e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="vehiclePlateNumber">License Plate Number</Label>
          <Input
            id="vehiclePlateNumber"
            placeholder="Plate number"
            value={formData.vehiclePlateNumber}
            onChange={(e) => updateField("vehiclePlateNumber", e.target.value)}
          />
        </div>

        <SectionHeader title="Property Damage" />
        <div className="space-y-2">
          <Label htmlFor="propertyDamageItems">Items Damaged</Label>
          <Input
            id="propertyDamageItems"
            placeholder="Describe damaged items"
            value={formData.propertyDamageItems}
            onChange={(e) => updateField("propertyDamageItems", e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="propertyDamageValue">Estimated Value</Label>
          <Input
            id="propertyDamageValue"
            placeholder="Estimated damage value"
            value={formData.propertyDamageValue}
            onChange={(e) => updateField("propertyDamageValue", e.target.value)}
          />
        </div>

        <SectionHeader title="Medical Response" />
        <div className="flex items-center gap-2">
          <Checkbox
            id="transportedToHospital"
            checked={formData.transportedToHospital}
            onCheckedChange={(val) =>
              updateField("transportedToHospital", !!val)
            }
          />
          <Label htmlFor="transportedToHospital">Transported to Hospital</Label>
        </div>
        <div className="flex items-center gap-2">
          <Checkbox
            id="signedRMA"
            checked={formData.signedRMA}
            onCheckedChange={(val) => updateField("signedRMA", !!val)}
          />
          <Label htmlFor="signedRMA">
            Signed RMA (Refusal of Medical Assistance)
          </Label>
        </div>

        <SectionHeader title="Reporting Officer" />
        <div className="space-y-2">
          <Label htmlFor="officerName">Officer Name</Label>
          <Input
            id="officerName"
            placeholder="Officer name"
            value={formData.officerName}
            onChange={(e) => updateField("officerName", e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="officerBadgeNumber">Badge Number</Label>
          <Input
            id="officerBadgeNumber"
            placeholder="Badge number"
            value={formData.officerBadgeNumber}
            onChange={(e) => updateField("officerBadgeNumber", e.target.value)}
          />
        </div>
      </div>

      <div className="flex justify-end gap-3 pt-6">
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          disabled={isLoading}
        >
          Cancel
        </Button>
        <Button onClick={handleSave} disabled={isLoading || !hasChanges}>
          {isLoading && <Spinner className="h-4 w-4 mr-2" />}
          {submitLabel}
        </Button>
      </div>
    </div>
  );
}
