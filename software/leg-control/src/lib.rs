//! Calculates the angle of the knee of one leg.

/// The length of the upper leg, in millimetres.
const UPPER_LEG_MM: f64 = 110.1;

/// The length of the lower leg, in millimetres.
const LOWER_LEG_MM: f64 = 189.9;

/// Returns the angle between the upper and the lower leg, in degrees, for a distance between the hip and the foot.
pub fn knee_angle_degrees(distance_mm: f64) -> f64 {
    let cosine = (UPPER_LEG_MM.powi(2) + LOWER_LEG_MM.powi(2) - distance_mm.powi(2)) / (2.0 * UPPER_LEG_MM * LOWER_LEG_MM);
    let angle = cosine.acos().to_degrees();
    if angle.is_nan() { 90.0 } else { angle }
}

/// Returns the distance between the hip and the foot that belongs to an angle of the knee.
pub fn distance_for_knee_angle_mm(angle_degrees: f64) -> f64 {
    let mut distance_mm = LOWER_LEG_MM - UPPER_LEG_MM;
    while knee_angle_degrees(distance_mm) < angle_degrees {
        distance_mm += 0.0001;
    }
    distance_mm
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn the_knee_has_an_angle_at_the_full_reach() {
        assert!(!knee_angle_degrees(UPPER_LEG_MM + LOWER_LEG_MM).is_nan());
    }

    #[test]
    fn the_knee_bends_when_the_foot_is_closer() {
        assert!(knee_angle_degrees(200.0) < knee_angle_degrees(250.0));
    }
}
