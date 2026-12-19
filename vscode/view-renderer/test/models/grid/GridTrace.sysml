// Grid View fixtures: a kettle's needs, system requirements, design and tests, traced with
// derivation, satisfy, verify, refinement and allocation (SysML v2 9.2.20.2.5).
package KettleTrace {
    private import StandardViewDefinitions::*;
    private import Views::*;
    private import RequirementDerivation::*;
    private import ModelingMetadata::*;

    package Needs {
        requirement <'N-01'> boilQuickly {
            doc /* The user wants water for one cup boiled within two minutes. */
        }
        requirement <'N-02'> safeToTouch {
            doc /* The outside of the kettle stays safe to touch. */
        }
        requirement <'N-03'> quiet {
            doc /* The kettle does not wake the house. */
        }
    }

    package SystemRequirements {
        requirement <'SYS-01'> heaterPower {
            doc /* The heater shall deliver at least 2 kW. */
        }
        requirement <'SYS-02'> autoShutOff {
            doc /* The kettle shall switch off within 5 s of boiling. */
        }
        requirement <'SYS-03'> wallTemperature {
            doc /* The outer wall shall stay below 45 °C. */
        }
        requirement <'SYS-04'> noiseLimit {
            doc /* The kettle shall emit less than 55 dB while heating. */
        }
    }

    package Design {
        part def Kettle {
            part heater;
            part thermostat;
            part shell;
        }
        part kettle : Kettle;
        action def Heat;
        action def SwitchOff;
        action heat : Heat;
        action switchOff : SwitchOff;
        use case def BoilWater;
    }

    package Tests {
        verification def PowerTest;
        verification powerTest : PowerTest {
            objective { verify SystemRequirements::heaterPower; }
        }
        verification shutOffTest {
            objective { verify SystemRequirements::autoShutOff; }
        }
    }

    package Trace {
        #derivation connection {
            end #original ::> Needs::boilQuickly;
            end #derive ::> SystemRequirements::heaterPower;
            end #derive ::> SystemRequirements::autoShutOff;
        }
        #derivation connection {
            end #original ::> Needs::safeToTouch;
            end #derive ::> SystemRequirements::wallTemperature;
        }
        satisfy SystemRequirements::heaterPower by Design::kettle.heater;
        satisfy SystemRequirements::autoShutOff by Design::kettle.thermostat;
        satisfy SystemRequirements::wallTemperature by Design::kettle.shell;
        allocate Design::heat to Design::kettle.heater;
        #refinement dependency Design::Heat to Design::BoilWater;
    }

    package TraceViews {
        view needsToRequirements : GridView {
            expose Needs::**;
            expose SystemRequirements::**;
        }
        view requirementsToDesign : GridView {
            expose SystemRequirements::**;
            expose Design::**;
        }
        view requirementsToTests : GridView {
            expose SystemRequirements::**;
            expose Tests::**;
        }
        view functionsToUseCases : GridView {
            expose Design::Heat;
            expose Design::BoilWater;
        }
        view requirementTable : GridView {
            expose SystemRequirements::**;
            filter @SysML::RequirementUsage;
            render asElementTable;
        }
    }
}
