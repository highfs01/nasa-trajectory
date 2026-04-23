"use client";

import * as React from "react";
import dynamic from "next/dynamic";
import {
  Box,
  Paper,
  Slider,
  Stack,
  Typography,
  IconButton,
  Tooltip,
  Chip,
} from "@mui/material";
import PlayArrowIcon from "@mui/icons-material/PlayArrow";
import PauseIcon from "@mui/icons-material/Pause";
import RestartAltIcon from "@mui/icons-material/RestartAlt";
import type { TrajectoryData } from "@/lib/trajectory";

const TrajectoryScene = dynamic(() => import("./TrajectoryScene"), {
  ssr: false,
  loading: () => (
    <Box
      sx={{
        width: "100%",
        height: "100%",
        display: "grid",
        placeItems: "center",
        color: "text.secondary",
      }}
    >
      Loading 3D scene…
    </Box>
  ),
});

function formatTime(sec: number) {
  const m = Math.floor(sec / 60);
  const s = sec - m * 60;
  return `${m.toString().padStart(2, "0")}:${s.toFixed(1).padStart(4, "0")}`;
}

function formatBig(n: number) {
  return n.toLocaleString(undefined, { maximumFractionDigits: 0 });
}

export default function TrajectoryViewer({ data }: { data: TrajectoryData }) {
  const [index, setIndex] = React.useState(0);
  const [playing, setPlaying] = React.useState(false);
  const [speed, setSpeed] = React.useState(4); // steps per frame
  const last = data.points.length - 1;

  React.useEffect(() => {
    if (!playing) return;
    let raf = 0;
    let prev = performance.now();
    const loop = (now: number) => {
      const dt = now - prev;
      if (dt > 16) {
        prev = now;
        setIndex((i) => {
          const next = i + speed;
          if (next >= last) {
            setPlaying(false);
            return last;
          }
          return next;
        });
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [playing, speed, last]);

  const p = data.points[index];

  return (
    <Paper
      variant="outlined"
      sx={{
        overflow: "hidden",
        borderColor: "divider",
        bgcolor: "background.paper",
      }}
    >
      <Box
        sx={{
          position: "relative",
          width: "100%",
          height: { xs: 380, sm: 480, md: 560 },
          borderBottom: "1px solid",
          borderColor: "divider",
        }}
      >
        <TrajectoryScene data={data} index={index} />

        {/* Telemetry overlay */}
        <Box
          sx={{
            position: "absolute",
            top: 12,
            left: 12,
            px: 1.5,
            py: 1,
            borderRadius: 1,
            bgcolor: (t) =>
              t.palette.mode === "dark"
                ? "rgba(5,8,15,0.6)"
                : "rgba(255,255,255,0.75)",
            border: "1px solid",
            borderColor: "divider",
            backdropFilter: "blur(6px)",
            fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
            fontSize: 12,
            lineHeight: 1.6,
            color: "text.primary",
            pointerEvents: "none",
            minWidth: 220,
          }}
        >
          <div style={{ opacity: 0.7 }}>M50 · ft · ft/s</div>
          <div>
            t&nbsp;&nbsp;= {formatTime(p.t)} <span style={{ opacity: 0.5 }}>({p.rawT.toFixed(1)}s)</span>
          </div>
          <div>X&nbsp;= {formatBig(p.x)}</div>
          <div>Y&nbsp;= {formatBig(p.y)}</div>
          <div>Z&nbsp;= {formatBig(p.z)}</div>
          <div style={{ marginTop: 4 }}>
            |v| = {formatBig(p.speed)}&nbsp;ft/s
          </div>
        </Box>

        <Stack
          direction="row"
          spacing={1}
          sx={{ position: "absolute", top: 12, right: 12 }}
        >
          <Chip
            size="small"
            color="success"
            variant="outlined"
            label="start"
            sx={{ fontFamily: "monospace" }}
          />
          <Chip
            size="small"
            color="error"
            variant="outlined"
            label="end"
            sx={{ fontFamily: "monospace" }}
          />
        </Stack>
      </Box>

      {/* Controls */}
      <Box sx={{ px: 3, py: 2 }}>
        <Stack direction="row" alignItems="center" spacing={1.5}>
          <Tooltip title={playing ? "Pause" : "Play"}>
            <IconButton
              color="primary"
              onClick={() => {
                if (index >= last) setIndex(0);
                setPlaying((v) => !v);
              }}
            >
              {playing ? <PauseIcon /> : <PlayArrowIcon />}
            </IconButton>
          </Tooltip>
          <Tooltip title="Reset">
            <IconButton
              onClick={() => {
                setPlaying(false);
                setIndex(0);
              }}
            >
              <RestartAltIcon />
            </IconButton>
          </Tooltip>

          <Slider
            value={index}
            min={0}
            max={last}
            step={1}
            onChange={(_, v) => {
              setPlaying(false);
              setIndex(Array.isArray(v) ? v[0] : v);
            }}
            aria-label="time"
            sx={{
              mx: 2,
              color: "secondary.main",
              "& .MuiSlider-thumb": {
                boxShadow: (t) => `0 0 10px ${t.palette.secondary.main}`,
              },
            }}
          />

          <Box sx={{ minWidth: 120, textAlign: "right", fontFamily: "monospace" }}>
            <Typography variant="body2" color="text.secondary">
              {formatTime(p.t)} / {formatTime(data.durationSec)}
            </Typography>
          </Box>
        </Stack>

        <Stack
          direction="row"
          spacing={2}
          alignItems="center"
          sx={{ mt: 1, pl: 1 }}
        >
          <Typography variant="caption" color="text.secondary">
            Playback speed
          </Typography>
          <Slider
            size="small"
            value={speed}
            min={1}
            max={20}
            step={1}
            marks
            onChange={(_, v) => setSpeed(Array.isArray(v) ? v[0] : v)}
            sx={{ maxWidth: 260, color: "primary.main" }}
          />
          <Typography
            variant="caption"
            color="text.secondary"
            sx={{ fontFamily: "monospace" }}
          >
            ×{speed}
          </Typography>
        </Stack>
      </Box>
    </Paper>
  );
}
