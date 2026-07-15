(function() {
    angular
        .module('allocations.core')
        .factory('allocationsModel', AllocationsModel);

    function AllocationsModel($q) {

        var model = {
            currentallocation: {
                'allocationid': '',
                'isactive': true,
                'isshipsimmediately': true,
                'shipdate': '',
                'chargeall': true,
                'chargenone': false,
                'chargetype': 'chargeall',
                'isdelayproductcharge': false,
                'isdelayshippingcharge': false,
                'isdeposit': false,
                'isdepositpercentage': false,
                'isdepositamount': false,
                'depositpercentage': '',
                'depositamount': '',
                'deposittype': 'percentage',
                'checkouttype': 'one',
                'issinglepurchasechance': true,
                'futureshipdates': []
            }
        };

        return model;

    }
})();
