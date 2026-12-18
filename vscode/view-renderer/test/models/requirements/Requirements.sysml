package KettleRequirements {
    doc /* Requirement notation fixture of the fork renderer: an electric kettle. */
    private import ISQ::*;
    private import SI::*;
    private import RequirementDerivation::*;
    private import StandardViewDefinitions::*;

    metadata def <sysReq> SystemRequirement;

    part def Kettle {
        attribute boilTime : DurationValue;
        attribute capacity : VolumeValue;
        attribute mode : Mode;
    }
    enum def Mode { enum normal; enum ecoMode; }
    part def User;

    concern def <'C-1'> WaitingTime {
        subject kettle : Kettle;
        stakeholder user : User;
        doc /* Users do not want to wait long for hot water. */
    }

    requirement def <'R-T'> MaximumTime {
        doc /* The measured time shall not exceed the limit. */
        attribute actual : DurationValue;
        attribute limit : DurationValue;
        require constraint { actual <= limit }
    }

    requirement <'STK-1'> quickBoil {
        subject kettle : Kettle;
        frame concern waiting : WaitingTime;
        doc /* A full kettle shall boil quickly enough that users
             * do not leave it.
             *
             * Measured from switch-on. */
    }

    #sysReq requirement <'SYS-1'> boilTimeLimit : MaximumTime {
        subject kettle : Kettle;
        doc /* In normal mode, the kettle shall boil 1.7 l of water in at most 240 s. */
        attribute :>> actual = kettle.boilTime;
        attribute :>> limit = 240 [s];
        assume constraint { kettle.mode == Mode::normal }
    }

    #sysReq requirement <'SYS-2'> capacityRange {
        subject kettle : Kettle;
        doc /* The kettle shall hold at least 1.7 l. */
        require constraint { kettle.capacity >= 1.7 [L] }
    }

    #derivation connection boilDerivation {
        end #original ::> quickBoil;
        end #derive ::> boilTimeLimit;
        end #derive ::> capacityRange;
    }

    part prototype : Kettle;
    satisfy boilTimeLimit by prototype;

    verification def BoilTest {
        subject testKettle : Kettle;
        objective {
            verify boilTimeLimit;
        }
    }

    view requirements : GeneralView {
        expose WaitingTime;
        expose MaximumTime;
        expose quickBoil;
        expose boilTimeLimit;
        expose capacityRange;
        expose boilDerivation;
        expose prototype;
        expose BoilTest;
    }
}
