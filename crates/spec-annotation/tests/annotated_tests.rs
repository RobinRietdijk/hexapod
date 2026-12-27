//! Shows that a test with the annotation still runs as a normal test.
//!
//! The annotations here only try out the format, so they use the topic `EXAMPLE`, which has no specs.

use spec_annotation::spec;

#[spec("HEX.EXAMPLE.001")]
#[test]
fn a_test_can_name_one_spec() {}

#[spec("HEX.EXAMPLE.001", "HEX.EXAMPLE.002")]
#[test]
fn a_test_can_name_several_specs() {}

#[spec("HEX.EXAMPLE.003")]
#[test]
#[should_panic(expected = "the body of the test runs")]
fn the_body_of_an_annotated_test_runs() {
    panic!("the body of the test runs");
}

#[test]
#[spec("HEX.EXAMPLE.003")]
#[should_panic(expected = "the body of the test runs")]
fn the_annotation_can_be_below_the_test_attribute() {
    panic!("the body of the test runs");
}
