// Two contexts whose own ports carry an item from one to the other: the ports on the border of a
// box drawn with parts inside (see test/orientation.test.ts).
package BoundaryPorts {
    item def Parcel;
    item def Power;
    port def PowerPort { out item p : Power; }
    part def Supply { port powerOut : PowerPort; }
    part def Scanner { port powerIn : ~PowerPort; port parcelIn { in item p : Parcel; } }
    part def Shelf;

    part def SortingHall {
        port arrival { in item p : Parcel; }
        port dispatch { out item p : Parcel; }
        part supply : Supply;
        part scanner : Scanner;
        part shelf : Shelf;
        flow supply.powerOut.p to scanner.powerIn.p;
        flow arrival.p to scanner.parcelIn.p;
    }
    part def Depot {
        port arrival { in item p : Parcel; }
        port dispatch { out item p : Parcel; }
        part shelf : Shelf;
    }
    flow SortingHall.dispatch to Depot.arrival;

    view handover : StandardViewDefinitions::InterconnectionView {
        expose SortingHall;
        expose Depot;
    }
}
