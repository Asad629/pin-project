import React from "react";
import * as DropdownMenu from "zeego/dropdown-menu";

interface MediaMenuProps {
  onPickMedia?: () => void;
  onTakeMedia?: () => void;
  onRecordVideo?: () => void;
  onPickDocument?: () => void;
  onDelete?: () => void;
  trigger: React.ReactElement;
  disabled?: boolean;
  showVideoOptions?: boolean;
  showDocumentOption?: boolean;
}

const MediaMenu = ({
  onPickMedia,
  onTakeMedia,
  onRecordVideo,
  onPickDocument,
  onDelete,
  trigger,
  disabled,
  showVideoOptions = false,
  showDocumentOption = false,
}: MediaMenuProps) => {
  if (disabled) {
    return trigger;
  }

  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger>{trigger}</DropdownMenu.Trigger>

      <DropdownMenu.Content>
        <DropdownMenu.Group>
          <DropdownMenu.Item key="camera" onSelect={() => onTakeMedia?.()}>
            <DropdownMenu.ItemIcon
              ios={{
                name: "camera",
                pointSize: 18,
              }}
              androidIconName="ic_menu_camera"
            />
            <DropdownMenu.ItemTitle>Take photo</DropdownMenu.ItemTitle>
          </DropdownMenu.Item>

          {showVideoOptions && onRecordVideo && (
            <DropdownMenu.Item key="video" onSelect={() => onRecordVideo()}>
              <DropdownMenu.ItemIcon
                ios={{
                  name: "video",
                  pointSize: 18,
                }}
                androidIconName="ic_menu_slideshow"
              />
              <DropdownMenu.ItemTitle>Record video</DropdownMenu.ItemTitle>
            </DropdownMenu.Item>
          )}

          <DropdownMenu.Item key="media" onSelect={() => onPickMedia?.()}>
            <DropdownMenu.ItemIcon
              ios={{
                name: "photo",
                pointSize: 18,
              }}
              androidIconName="ic_menu_gallery"
            />
            <DropdownMenu.ItemTitle>
              {showVideoOptions
                ? "Choose photo or video"
                : "Choose from Gallery"}
            </DropdownMenu.ItemTitle>
          </DropdownMenu.Item>

          {showDocumentOption && onPickDocument && (
            <DropdownMenu.Item key="document" onSelect={() => onPickDocument()}>
              <DropdownMenu.ItemIcon
                ios={{
                  name: "doc",
                  pointSize: 18,
                }}
                androidIconName="ic_menu_search"
              />
              <DropdownMenu.ItemTitle>Choose file</DropdownMenu.ItemTitle>
            </DropdownMenu.Item>
          )}

          {onDelete && (
            <>
              <DropdownMenu.Separator />
              <DropdownMenu.Item
                key="delete"
                onSelect={() => onDelete?.()}
                destructive
              >
                <DropdownMenu.ItemIcon
                  ios={{
                    name: "trash",
                    pointSize: 18,
                  }}
                  androidIconName="ic_menu_delete"
                />
                <DropdownMenu.ItemTitle>
                  Remove attachment
                </DropdownMenu.ItemTitle>
              </DropdownMenu.Item>
            </>
          )}
        </DropdownMenu.Group>
      </DropdownMenu.Content>
    </DropdownMenu.Root>
  );
};

export default MediaMenu;
