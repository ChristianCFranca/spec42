// Exercises the Action Flow View notation (SysML v2 8.2.3.16-8.2.3.17): start and done,
// fork and join, decide and merge with guarded successions, parameters as pins, flows between
// pins, a binding to the owner's parameter, perform, send and accept actions.
package ActionFlow {
    private import ScalarValues::*;
    private import StandardViewDefinitions::*;

    item def Order;
    item def Invoice;
    part def Customer;

    action def PickItems { in order : Order; }
    action def Ship { in order : Order; }

    action def FulfilOrder {
        in order : Order;
        out invoice : Invoice;

        first start;
        then accept orderPlaced : Order;

        then fork splitWork;
            then check;
            then bill;

        action check {
            in order : Order;
            out approved : Order;
        }
        action bill {
            in order : Order;
            out invoice : Invoice;
        }
        bind check.order = order;
        bind bill.order = order;
        bind invoice = bill.invoice;

        first check then joinWork;
        first bill then joinWork;
        join joinWork;
        first joinWork then route;

        decide route;
            if isExpress then express;
            else regular;

        perform action express : Ship { in order : Order; }
        action regular : Ship { in order : Order; }
        flow check.approved to express.order;
        flow check.approved to regular.order;

        first express then rejoin;
        first regular then rejoin;
        merge rejoin;

        then action notify send invoice to customer;
        then done;

        attribute isExpress : Boolean;
        ref part customer : Customer;
    }

    view fulfilment : ActionFlowView {
        expose FulfilOrder;
    }
}
