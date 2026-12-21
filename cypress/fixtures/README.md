# Demo fixtures

The provider responses and Comma demo data are synthetic; no credentials or
recorded drives are needed. `demo-video.ts` is a two-second solid-color test
clip, not driving footage. `demo-sprite.jpg` is a solid-color thumbnail strip.
Regenerate them with:

```sh
ffmpeg -f lavfi -i color=c=blue:s=160x90:r=5:d=2 -c:v libx264 -threads 1 -tune stillimage -pix_fmt yuv420p -f mpegts cypress/fixtures/demo-video.ts
ffmpeg -f lavfi -i color=c=blue:s=1536x80 -frames:v 1 -c:v mjpeg -threads 1 cypress/fixtures/demo-sprite.jpg
```
