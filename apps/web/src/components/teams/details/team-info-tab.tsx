"use client";

import { DepartmentIcon } from "@/components/shared/avatars/department-icon";
import { SectionCard } from "@/components/shared/cards/section-card";
import Colors from "@/lib/colors";
import { getFullName } from "@/lib/utils";
import type { Department } from "@pin/contracts/entities";
import { ChevronRight, Users } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

interface TeamInfoTabProps {
  team: Department;
}

export function TeamInfoTab({ team }: TeamInfoTabProps) {
  const allUsers = team.users || [];

  return (
    <>
      <SectionCard>
        <div className="flex items-center gap-4">
          <DepartmentIcon department={team} containerSize={64} size={32} />
          <div className="flex-1">
            <h1 className="text-xl font-semibold tracking-tight text-heading">
              {team.name}
            </h1>
            <p className="text-sm text-muted-foreground mt-1">
              {allUsers.length} member
              {allUsers.length !== 1 ? "s" : ""}
            </p>
          </div>
        </div>
      </SectionCard>

      {team.description && (
        <SectionCard>
          <span className="text-sm font-medium text-foreground">
            Description
          </span>
          <p className="text-sm text-muted-foreground mt-2">
            {team.description}
          </p>
        </SectionCard>
      )}

      <SectionCard>
        <div className="flex items-center gap-2 mb-3">
          <div
            className="w-4 h-4 rounded"
            style={{ backgroundColor: team.color || Colors.gray.dark }}
          />
          <span className="text-sm font-medium text-foreground">
            Team Color
          </span>
        </div>
        <div className="flex items-center gap-3">
          <div
            className="w-10 h-10 rounded-lg"
            style={{ backgroundColor: team.color || Colors.gray.dark }}
          />
          <span className="text-sm text-muted-foreground font-mono">
            {team.color}
          </span>
        </div>
      </SectionCard>

      <SectionCard>
        <div className="flex items-center gap-2 mb-3">
          <Users className="w-4 h-4 text-muted-foreground" />
          <span className="text-sm font-medium text-foreground">
            Members ({allUsers.length})
          </span>
        </div>
        {allUsers.length === 0 ? (
          <p className="text-sm text-muted-foreground py-4 text-center">
            No members yet
          </p>
        ) : (
          <div className="divide-y divide-border max-h-64 overflow-y-auto pr-1">
            {allUsers.map((user) => {
              const fullName = getFullName(user);
              const initials = fullName
                .split(" ")
                .map((n) => n[0])
                .join("")
                .toUpperCase()
                .slice(0, 2);
              return (
                <Link
                  key={user.id}
                  href={`/users/${user.id}`}
                  className="flex items-center justify-between py-3 first:pt-0 last:pb-0 hover:bg-muted/50 -mx-4 px-4 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className="w-10 h-10 rounded-full flex items-center justify-center text-white text-sm font-medium"
                      style={{
                        backgroundColor: team.color || Colors.gray.dark,
                      }}
                    >
                      {user.profilePicture ? (
                        <Image
                          src={user.profilePicture}
                          alt={fullName}
                          width={40}
                          height={40}
                          className="w-full h-full rounded-full object-cover"
                          unoptimized
                        />
                      ) : (
                        initials
                      )}
                    </div>
                    <div>
                      <span className="text-sm font-medium text-foreground block">
                        {fullName}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {user.role.name}
                      </span>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-muted-foreground/70" />
                </Link>
              );
            })}
          </div>
        )}
      </SectionCard>
    </>
  );
}
