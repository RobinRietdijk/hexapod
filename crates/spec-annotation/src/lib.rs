//! The annotation `#[spec(...)]`, which says which specs a test proves.
//!
//! The annotation changes nothing in the test. It only checks that it is written correctly, so that a script can rely on it.

use proc_macro::TokenStream;

/// Names the specs that a test proves.
///
/// One test can name several specs, and several tests can name the same spec. Put the annotation above `#[test]`:
///
/// ```no_run
/// use spec_annotation::spec;
///
/// #[spec("HEX.SAFE.002", "HEX.CTRL.003")]
/// #[test]
/// fn the_robot_stops_when_the_stop_key_is_pressed() {
///     // The test itself.
/// }
/// ```
///
/// The code does not compile when the annotation has no spec, has a wrong code, or is not above a test:
///
/// ```compile_fail
/// use spec_annotation::spec;
///
/// #[spec("HEX.SAFE.002")]
/// fn this_is_not_a_test() {}
/// ```
#[proc_macro_attribute]
pub fn spec(annotation: TokenStream, function: TokenStream) -> TokenStream {
    let mistake = find_mistake(
        &split_into_parts(annotation),
        &split_into_parts(function.clone()),
    );
    match mistake {
        Some(message) => compile_error(&message),
        None => function,
    }
}

/// Splits code into its parts: words, texts, symbols, and everything between two brackets as one part.
fn split_into_parts(code: TokenStream) -> Vec<String> {
    code.into_iter().map(|part| part.to_string()).collect()
}

/// Returns code that makes the compiler stop with the message.
fn compile_error(message: &str) -> TokenStream {
    format!("compile_error!({message:?});")
        .parse()
        .expect("a call with one text is always correct code")
}

/// Returns what is wrong with an annotation, or nothing when it is correct.
fn find_mistake(annotation_parts: &[String], function_parts: &[String]) -> Option<String> {
    if annotation_parts.is_empty() {
        return Some(r#"name at least one spec, such as #[spec("HEX.SAFE.002")]"#.to_owned());
    }
    // The parts alternate between a code and a comma.
    for code_and_comma in annotation_parts.chunks(2) {
        let quoted_code = &code_and_comma[0];
        if !is_quoted_spec_code(quoted_code) {
            return Some(format!(
                r#"{quoted_code} is not the code of a spec, such as "HEX.SAFE.002""#
            ));
        }
        if code_and_comma
            .get(1)
            .is_some_and(|separator| separator != ",")
        {
            return Some("put a comma between two specs".to_owned());
        }
    }
    if !is_test(function_parts) {
        return Some("put #[spec] above the #[test] of a test".to_owned());
    }
    None
}

/// Returns whether a part is a code such as `"HEX.SAFE.002"`, with the quotes around it.
fn is_quoted_spec_code(part: &str) -> bool {
    let code = part
        .strip_prefix('"')
        .and_then(|rest| rest.strip_suffix('"'));
    let sections: Vec<&str> = code.unwrap_or_default().split('.').collect();
    let [project, topic, number] = sections[..] else {
        return false;
    };
    project == "HEX"
        && !topic.is_empty()
        && topic
            .chars()
            .all(|character| character.is_ascii_uppercase())
        && number.len() == 3
        && number.chars().all(|character| character.is_ascii_digit())
}

/// Returns whether `#[test]` is above the function, below the annotation.
fn is_test(function_parts: &[String]) -> bool {
    function_parts
        .windows(2)
        .any(|pair| pair[0] == "#" && pair[1] == "[test]")
}

#[cfg(test)]
mod tests {
    use super::*;

    /// Returns the parts of a function that is a test.
    fn test_function_parts() -> Vec<String> {
        to_parts(&["#", "[test]", "fn", "stops", "()", "{}"])
    }

    /// Turns texts into parts of code.
    fn to_parts(texts: &[&str]) -> Vec<String> {
        texts.iter().map(|&text| text.to_owned()).collect()
    }

    /// Checks that an annotation above a test gives a message that contains the expected text.
    fn assert_mistake(annotation_parts: &[&str], expected_message: &str) {
        let message =
            find_mistake(&to_parts(annotation_parts), &test_function_parts()).unwrap_or_default();
        assert!(
            message.contains(expected_message),
            "expected '{expected_message}', got '{message}'"
        );
    }

    #[test]
    fn one_or_more_specs_are_correct() {
        for annotation in [
            vec![r#""HEX.SAFE.002""#],
            vec![r#""HEX.SAFE.002""#, ",", r#""HEX.CTRL.003""#],
            vec![r#""HEX.SAFE.002""#, ",", r#""HEX.CTRL.003""#, ","],
        ] {
            assert_eq!(
                find_mistake(&to_parts(&annotation), &test_function_parts()),
                None
            );
        }
    }

    #[test]
    fn an_annotation_names_at_least_one_spec() {
        assert_mistake(&[], "at least one spec");
    }

    #[test]
    fn a_code_has_the_format_of_a_spec() {
        for wrong_code in [
            r#""""#,
            r#""SAFE.002""#,
            r#""HEX.SAFE.02""#,
            r#""HEX.SAFE.0002""#,
            r#""HEX.SAFE.00A""#,
            r#""HEX..002""#,
            r#""HEX.safe.002""#,
            r#""HEX.SAFE.002.1""#,
            "HEX",
            "2",
        ] {
            assert_mistake(&[wrong_code], "is not the code of a spec");
        }
    }

    #[test]
    fn every_code_is_checked() {
        assert_mistake(
            &[r#""HEX.SAFE.002""#, ",", r#""HEX.CTRL""#],
            r#""HEX.CTRL" is not the code"#,
        );
    }

    #[test]
    fn there_is_a_comma_between_two_specs() {
        assert_mistake(&[r#""HEX.SAFE.002""#, r#""HEX.CTRL.003""#], "put a comma");
    }

    #[test]
    fn the_annotation_is_above_a_test() {
        let function_parts = to_parts(&["#", "[inline]", "fn", "test", "()", "{}"]);
        let message = find_mistake(&to_parts(&[r#""HEX.SAFE.002""#]), &function_parts);
        assert_eq!(
            message.as_deref(),
            Some("put #[spec] above the #[test] of a test")
        );
    }
}
