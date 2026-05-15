import React from "react";
import { Image, StyleSheet, Text, View } from "react-native";
import { getInitials } from "shared/utils/getInitials";

const AVATAR_COLOR = "#64748B";

interface GroupMember {
  id: string;
  name: string;
  image?: string;
}

interface GroupAvatarProps {
  members: GroupMember[];
  size?: number;
}

function MemberCell({
  member,
  fontSize,
  style,
}: {
  member: GroupMember;
  fontSize: number;
  style?: any;
}) {
  if (member.image) {
    return (
      <Image
        source={{ uri: member.image }}
        style={[styles.quarterCell, style, { flex: 1 }]}
      />
    );
  }
  return (
    <View
      style={[styles.quarterCell, style, { backgroundColor: AVATAR_COLOR }]}
    >
      <Text style={[styles.initials, { fontSize }]}>
        {getInitials(member.name)}
      </Text>
    </View>
  );
}

export default function GroupAvatar({ members, size = 44 }: GroupAvatarProps) {
  const displayMembers = members.slice(0, 4);
  const count = displayMembers.length;

  if (count === 0) {
    return <View style={[styles.container, { width: size, height: size }]} />;
  }

  if (count === 1) {
    const member = displayMembers[0];
    if (member.image) {
      return (
        <Image
          source={{ uri: member.image }}
          style={[styles.container, { width: size, height: size }]}
        />
      );
    }
    return (
      <View
        style={[
          styles.container,
          { width: size, height: size, backgroundColor: AVATAR_COLOR },
        ]}
      >
        <Text style={[styles.initials, { fontSize: size * 0.4 }]}>
          {getInitials(member.name)}
        </Text>
      </View>
    );
  }

  if (count === 2) {
    return (
      <View style={[styles.container, { width: size, height: size }]}>
        {displayMembers.map((member, index) => {
          const half = index === 0 ? styles.leftHalf : styles.rightHalf;
          if (member.image) {
            return (
              <Image
                key={member.id}
                source={{ uri: member.image }}
                style={[styles.halfVertical, half]}
              />
            );
          }
          return (
            <View
              key={member.id}
              style={[
                styles.halfVertical,
                half,
                { backgroundColor: AVATAR_COLOR },
              ]}
            >
              <Text style={[styles.initials, { fontSize: size * 0.28 }]}>
                {getInitials(member.name)}
              </Text>
            </View>
          );
        })}
      </View>
    );
  }

  if (count === 3) {
    return (
      <View style={[styles.container, { width: size, height: size }]}>
        {displayMembers[0].image ? (
          <Image
            source={{ uri: displayMembers[0].image }}
            style={[styles.halfVertical, styles.leftHalf]}
          />
        ) : (
          <View
            style={[
              styles.halfVertical,
              styles.leftHalf,
              { backgroundColor: AVATAR_COLOR },
            ]}
          >
            <Text style={[styles.initials, { fontSize: size * 0.2 }]}>
              {getInitials(displayMembers[0].name)}
            </Text>
          </View>
        )}
        <View style={styles.rightColumn}>
          {displayMembers.slice(1).map((member, index) => (
            <MemberCell
              key={member.id}
              member={member}
              fontSize={size * 0.18}
              style={index === 0 ? styles.topRight : styles.bottomRight}
            />
          ))}
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.container, { width: size, height: size }]}>
      <View style={styles.row}>
        {displayMembers.slice(0, 2).map((member, index) => (
          <MemberCell
            key={member.id}
            member={member}
            fontSize={size * 0.18}
            style={index === 0 ? styles.topLeft : styles.topRight}
          />
        ))}
      </View>
      <View style={styles.row}>
        {displayMembers.slice(2, 4).map((member, index) => (
          <MemberCell
            key={member.id}
            member={member}
            fontSize={size * 0.18}
            style={index === 0 ? styles.bottomLeft : styles.bottomRight}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 22,
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
  },
  initials: {
    fontWeight: "600",
    color: "white",
  },
  halfVertical: {
    position: "absolute",
    top: 0,
    bottom: 0,
    width: "50%",
    alignItems: "center",
    justifyContent: "center",
  },
  leftHalf: {
    left: 0,
  },
  rightHalf: {
    right: 0,
  },
  rightColumn: {
    position: "absolute",
    right: 0,
    top: 0,
    bottom: 0,
    width: "50%",
  },
  row: {
    flexDirection: "row",
    flex: 1,
  },
  quarterCell: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  topLeft: {
    borderTopLeftRadius: 22,
  },
  topRight: {
    borderTopRightRadius: 22,
  },
  bottomLeft: {
    borderBottomLeftRadius: 22,
  },
  bottomRight: {
    borderBottomRightRadius: 22,
  },
});
