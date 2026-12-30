/**
 * How the tests of this project name the specs that they prove. The owner chooses it when the project gets its first tests, because it
 * depends on the language and the test tool. The specs skill says how to choose. Without tests, the list stays empty.
 *
 * A mark is the text right before the code of a spec. There can be more than one, such as for two languages:
 *
 *     '@Spec('               finds @Spec("HEX.SEC.001")
 *     '@pytest.mark.spec('   finds @pytest.mark.spec("HEX.SEC.001", "HEX.SEC.002")
 */
export const TEST_MARKS: string[] = ['#[spec('];
