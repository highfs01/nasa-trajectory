import { Box, Container, Link, Stack, Typography } from "@mui/material";
import Header from "@/components/Header";
import TrajectoryViewer from "@/components/TrajectoryViewer";
import { loadTrajectory } from "@/lib/trajectory";

export default function Page() {
  const data = loadTrajectory();
  const mins = (data.durationSec / 60).toFixed(1);

  return (
    <Box sx={{ minHeight: "100vh", bgcolor: "background.default" }}>
      <Header />
      <Container maxWidth="lg" sx={{ py: { xs: 3, md: 5 } }}>
        <Stack spacing={1.5} sx={{ mb: 4 }}>
          <Typography
            variant="overline"
            color="secondary"
            sx={{ letterSpacing: "0.25em" }}
          >
            NASA · Artemis II · Post-RTC3 to EI
          </Typography>
          <Typography variant="h3" component="h1">
            A spacecraft, plotted one second at a time.
          </Typography>

          <Typography variant="body1" color="text.secondary">
            This file is a real aerospace trajectory published by NASA as part
            of the{" "}
            <Link
              href="https://www.nasa.gov/missions/artemis/artemis-2/track-nasas-artemis-ii-mission-in-real-time/"
              target="_blank"
              rel="noreferrer"
            >
              Artemis II real-time tracking release
            </Link>
            . Each row is a one-second snapshot of the Orion vehicle&rsquo;s
            position and velocity in the <b>M50</b> Earth-centred inertial
            frame, with positions in feet and velocities in feet per second.
            The segment shown covers roughly {mins} minutes between post-RTC3
            and Entry Interface, totalling {data.points.length.toLocaleString()} samples.
          </Typography>

          <Typography variant="body1" color="text.secondary">
            The dim blue curve is the full predicted path; the glowing teal
            trail is the distance travelled up to the current moment, and the
            red sphere is the vehicle&rsquo;s position at that instant. Drag
            the slider below to scrub through time, press play to watch it
            fly, or click-and-drag the scene to orbit the camera. Scroll to
            zoom. Green marks the start of the segment, red marks the end.
          </Typography>
        </Stack>

        <TrajectoryViewer data={data} />

        <Typography
          variant="caption"
          color="text.secondary"
          sx={{ display: "block", mt: 3, fontFamily: "monospace" }}
        >
          Source file header: {data.header.trim()} · frame {data.frame}
        </Typography>
      </Container>
    </Box>
  );
}
