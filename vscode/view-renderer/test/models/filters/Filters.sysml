package Filters {
    private import ScalarValues::*;
    private import StandardViewDefinitions::*;

    metadata def Safety { attribute isMandatory : Boolean; }

    part def Vehicle;
    part def Seat;

    package Parts {
        part seatBelt : Seat { @Safety { isMandatory = true; } }
        part airBag : Seat { @Safety { isMandatory = false; } }
        part wheel;
    }

    view def SafetyView :> GeneralView { filter @Safety; }

    // Exposes the parts package; the inherited filter keeps the annotated parts and the view's
    // own filter keeps the mandatory one.
    view mandatory : SafetyView {
        expose Parts::*;
        filter (as Safety).isMandatory;
    }

    // A bracketed condition on the expose, and a name the model does not declare.
    view unknown : GeneralView {
        expose Parts::**[@Safety];
        filter @Missing;
    }
}
