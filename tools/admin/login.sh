#!/bin/bash
# Admin login. Usage: RC_USER=... RC_PASS=... RC_WORKDIR=/some/dir/ bash tools/admin/login.sh
# Credentials come from the owner; never commit them.
: "${RC_USER:?set RC_USER}" "${RC_PASS:?set RC_PASS}" "${RC_WORKDIR:?set RC_WORKDIR}"
rm -f $RC_WORKDIR/cj; curl -s -c $RC_WORKDIR/cj -b $RC_WORKDIR/cj -o /dev/null https://rctrips.com/admin/ && curl -s -c $RC_WORKDIR/cj -b $RC_WORKDIR/cj -o /dev/null -w "%{redirect_url}\n" -X POST --data-urlencode "emailid=$RC_USER" --data-urlencode "password=$RC_PASS" -d "role=1&insert=Submit" https://rctrips.com/admin/Signin
