# Eversolo A6 API Documentation

## Device Control API

### Base URL

`http://{device_ip}:{port}`

### Authentication

Local network access, no authentication required

### Playback Control Endpoints

#### Local File System

- `GET /ZidooMusicControl/v2/getFileList`

  - Browse local storage directories
  - Parameters: path (string)

- `GET /ZidooMusicControl/v2/playFile`

  - Start playback of local file
  - Parameters: filePath (string)

- `GET /ZidooMusicControl/v2/getPlaybackState`
  - Get current playback information
  - Returns: source, track info, playback status

### Common Control Endpoints

- `/ZidooMusicControl/v2/play`
- `/ZidooMusicControl/v2/pause`
- `/ZidooMusicControl/v2/stop`
- `/ZidooMusicControl/v2/next`
- `/ZidooMusicControl/v2/previous`
- `/ZidooMusicControl/v2/setVolume`
- `/ZidooMusicControl/v2/getState`

### References and Resources

2. [Home Assistant Integration](https://github.com/hchris1/Eversolo)
3. [Eversolo Support Documentation](https://www.eversolo.com/Support/)
