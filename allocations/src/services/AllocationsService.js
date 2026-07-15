(function() {
    angular
        .module('allocations.core')
        .factory('allocationsService', AllocationsService);

    function AllocationsService($http, allocationsModel) {

    	var service = {
            getAllocation: getAllocation,
            getStats: getStats,
            getFutureShipDates: getFutureShipDates,
            addShipDate: addShipDate,
            removeShipDate: removeShipDate,
            saveGeneralSettings: saveGeneralSettings,
            applyCollateral: applyCollateral,
            removeCollateral: removeCollateral
        };
    	var urlBase = '/api/allocations';

        return service;

    	function getAllocation(allocationID) {
    		var data = {'allocationID': allocationID};

            return $http
                .get(urlBase + '?method=getAllocation', {params:data})
                .then(function(response) {
                    allocationsModel.currentallocation = cleanAllocationData(response.data[0]);
                    return getFutureShipDates(allocationID);
                });
        };

        function getStats(allocationID) {
            var data = {'allocationID': allocationID};

            return $http
                .get(urlBase + '?method=getStats', {params:data})
                .then(function(response) {
                    return cleanStatsData(response.data);
                });
        };

        function getFutureShipDates(allocationID) {
            var data = {'allocationID': allocationID};

            return $http
                .get(urlBase + '?method=getFutureShipDates', {params:data})
                .then(function(response) {
                    allocationsModel.currentallocation.futureshipdates = response.data;
                });
        };

        function addShipDate(shipDate, allocationID) {
            var data = {
                'shipDate': shipDate,
                'allocationID': allocationID
            };

            return $http
                .post(urlBase + '?method=addShipDate', data)
                .then(function(response) {
                    return getFutureShipDates(allocationID);
                });
        };

        function removeShipDate(shipDateID, allocationID) {
            var data = {
                'shipDateID': shipDateID,
                'allocationID': allocationID
            };

            return $http
                .post(urlBase + '?method=removeShipDate', data)
                .then(function(response) {
                    return getFutureShipDates(allocationID);
                });
        };

        function saveGeneralSettings(allocation, memberTypes) {
            var data = {
                'allocation': allocation,
                'memberTypes': memberTypes.join(',')
            };

            return $http
                .post(urlBase + '?method=saveGeneralSettings', data)
                .then(function(response) {
                    allocationsModel.currentallocation = cleanAllocationData(response.data[0]);
                    return getFutureShipDates(allocationsModel.currentallocation.allocationid);
                });
        };

        function applyCollateral(allocationID, collateral) {
            var data = {
                'allocationID': allocationID,
                'productID': collateral.productid,
                'quantity': 1
            };

            return $http.post(urlBase + '?method=applyCollateral', data);
        };

        function removeCollateral(allocationID, productID) {
            var data = {
                'allocationID': allocationID,
                'productID': productID
            };

            return $http.post(urlBase + '?method=removeCollateral', data);
        };

        function cleanAllocationData(data) {
            // cleanup booleans for Angular checkboxes (true/false vs 1/0)
            data.isactive = (data.isactive == 1);
            data.isshipsimmediately = (data.isshipsimmediately == 1);
            data.isdelayproductcharge = (data.isdelayproductcharge == 1);
            data.isdelayshippingcharge = (data.isdelayshippingcharge == 1);
            data.isdeposit = (data.isdeposit == 1);
            data.issinglepurchasechance = (data.issinglepurchasechance == 1);

            // cleanup numerics
            data.depositpercentage = parseFloat(data.depositpercentage);
            data.depositamount = parseFloat(data.depositamount);

            // custom derived data fields
            data.isdepositpercentage = (! isNaN(data.depositpercentage));
            data.isdepositamount = (! isNaN(data.depositamount));
            data.deposittype = data.isdepositpercentage ? 'percentage' : 'amount';
            data.checkouttype = data.issinglepurchasechance ? 'one' : 'multiple';

            if (data.isdelayproductcharge && data.isdelayshippingcharge && ! data.isdeposit) {
                data.chargetype = 'chargenone';
            } else if (data.isdeposit) {
                data.chargetype = 'chargedeposit';
            } else if (data.isdelayshippingcharge) {
                data.chargetype = 'chargeproducts';
            } else {
                data.chargetype = 'chargeall';
            }

            return data;
        };

        function cleanStatsData(data) {
            angular.forEach(data.TOTALSALES, function(product, key, obj) {
                if (angular.isNumber(product.AllocationCount)) {
                    obj[key].DerivedCount = angular.isNumber(product.AllocationAllocated) ? product.AllocationCount - product.AllocationAllocated : product.AllocationCount;
                } else {
                    if (angular.isNumber(product.ThirdPartyCount)) {
                        obj[key].DerivedCount = angular.isNumber(product.ThirdPartyAllocated) ? product.ThirdPartyCount - product.ThirdPartyAllocated : product.ThirdPartyCount;
                    } else {
                        obj[key].DerivedCount = angular.isNumber(product.Allocated) ? product.Count - product.Allocated : product.Count;
                    }
                }
            });

            return data;
        };
    }
})();
