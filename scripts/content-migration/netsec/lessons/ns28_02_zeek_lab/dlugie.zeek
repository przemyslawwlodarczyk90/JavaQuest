# Zgłasza długie połączenie do adresu zewnętrznego, z którym łączył się tylko jeden host.
@load base/frameworks/notice

module Lab;

export {
    redef enum Notice::Type += { Dlugie_Polaczenie };
    const prog: interval = 12hr &redef;
}

# domyślnie Zeek zalicza do lokalnych także adresy dokumentacyjne, których lab używa jako zewnętrznych
redef Site::private_address_space_is_local = F;
redef Site::local_nets += { 10.0.0.0/8 };

global klienci: table[addr] of set[addr];

event new_connection(c: connection)
    {
    local r = c$id$resp_h;
    if ( Site::is_local_addr(r) )
        return;
    if ( r !in klienci )
        klienci[r] = set();
    add klienci[r][c$id$orig_h];
    }

event connection_state_remove(c: connection)
    {
    local r = c$id$resp_h;
    if ( c$duration < prog || Site::is_local_addr(r) || |klienci[r]| != 1 )
        return;
    NOTICE([$note=Dlugie_Polaczenie, $conn=c, $identifier=cat(c$id$orig_h, r),
            $msg=fmt("%s -> %s trwa %.1f h, jedyny klient tego adresu", c$id$orig_h, r, c$duration / 1hr)]);
    }
