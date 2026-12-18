package States {
    private import ScalarValues::*;
    private import StandardViewDefinitions::*;

    item def Start;
    item def Stop;
    item def WaterFull;
    item def CycleDone;
    item def Fault;

    action def LockDoor;
    action def UnlockDoor;
    action def Agitate;
    action def Beep;

    // A washing machine's cycle: every state-transition construct the view draws.
    state def WasherCycle {
        attribute doorClosed : Boolean;

        entry; then idle;

        state idle;

        // A composite state: entry, do and exit actions, and its own nested machine.
        state running {
            entry action lockDoor : LockDoor;
            then filling;
            do action agitate : Agitate;
            exit action unlockDoor : UnlockDoor;

            state filling;
            state washing;
            transition fillDone first filling accept WaterFull then washing;
        }

        // Concurrent regions: a parallel state's substates have no transitions between them.
        state monitoring parallel {
            state doorWatch;
            state leakWatch;
        }

        transition startCycle first idle accept Start if doorClosed do action beep : Beep then running;
        transition finish first running accept CycleDone then idle;
        transition abort first running accept Stop then idle;
        transition fail first running accept Fault then done;
    }

    view washerCycle : StateTransitionView { expose WasherCycle; }
}
