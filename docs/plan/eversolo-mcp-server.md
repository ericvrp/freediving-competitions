# Eversolo MCP Server Plan

## Overview

Create an MCP server to control the Eversolo A6 streamer via its HTTP API endpoints.

## Server Components

### 1. Device Control API

- Base communication protocol: HTTP REST API
- Target device discovery on local network
- Connection management and state tracking
- Error handling and retry mechanisms

### 2. Local File System Control

- Endpoints:
  - `/ZidooMusicControl/v2/getFileList` - Browse local storage
  - `/ZidooMusicControl/v2/getState` - Current playback state
  - `/ZidooMusicControl/v2/playFile` - Start playback
  - `/ZidooMusicControl/v2/pause` - Pause playback
  - `/ZidooMusicControl/v2/stop` - Stop playback
  - `/ZidooMusicControl/v2/next` - Next track
  - `/ZidooMusicControl/v2/previous` - Previous track

### 3. Streaming Services Integration

- Qobuz Connect implementation:
  - Connect via Qobuz Connect protocol
  - Direct streaming control without additional apps
  - Queue management and playlist access
- YouTube Music:
  - Cast functionality for playback control
  - Search and browse library
- Spotify:
  - Spotify Connect protocol integration
  - Playlist and library access

## MCP Tools to Implement

1. Device Management Tools

   - discover_device: Find Eversolo A6 on network
   - get_device_status: Current device state
   - set_input_source: Switch between sources

2. Playback Control Tools

   - play_media: Universal play command for all sources
   - control_playback: Play, pause, stop, next, previous
   - adjust_volume: Volume and mute control
   - get_playback_state: Current playing status

3. Media Library Tools

   - browse_local_files: Navigate local storage
   - search_media: Search across all sources
   - manage_playlists: Create/edit playlists

4. Streaming Service Tools
   - connect_service: Initialize streaming service connection
   - browse_service: Navigate service-specific content
   - manage_queue: Control playback queue

## Implementation Phases

1. Base device control and local playback
2. Qobuz Connect integration
3. YouTube Music casting support
4. Spotify Connect implementation
