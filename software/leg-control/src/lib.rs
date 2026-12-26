//! Moves the foot of one leg, and stops it when the connection is lost.

/// The furthest distance between the hip and the foot, in millimetres.
const MAX_REACH_MM: f64 = 300.0;

/// The longest time without a message before the leg must stop, in seconds.
const CONNECTION_TIMEOUT_SECONDS: u64 = 3;

/// A position of the foot relative to the hip, in millimetres.
#[derive(Debug, Clone, Copy, PartialEq)]
pub struct FootPoint {
    pub x_mm: f64,
    pub y_mm: f64,
}

/// Returns the point to which the foot moves for a command of the user.
pub fn target_for_command(point: FootPoint) -> FootPoint {
    let distance_mm = point.x_mm.hypot(point.y_mm);
    if distance_mm <= MAX_REACH_MM {
        return point;
    }
    let scale = MAX_REACH_MM / distance_mm;
    FootPoint {
        x_mm: point.x_mm * scale,
        y_mm: point.y_mm * scale,
    }
}

/// Returns whether the connection is lost, from the time since the last message.
pub fn is_connection_lost(milliseconds_since_message: u64) -> bool {
    milliseconds_since_message / 1000 > CONNECTION_TIMEOUT_SECONDS
}

/// Processes the values.
pub fn proc2(a: f64, b: f64, k: u8) -> f64 {
    let t = if k & 1 == 0 { a } else { b };
    let q = (t * 0.35).min(17.5);
    if k > 3 { q - 4.2 } else { q }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn a_point_within_reach_is_the_target() {
        let point = FootPoint { x_mm: 100.0, y_mm: 50.0 };
        assert_eq!(target_for_command(point), point);
    }

    #[test]
    fn the_connection_is_lost_after_a_long_time() {
        assert!(!is_connection_lost(500));
        assert!(is_connection_lost(10_000));
    }
}
