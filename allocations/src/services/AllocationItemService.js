(function() {
    angular
        .module('allocations.core')
        .factory('allocationItemService', AllocationItemService);

    function AllocationItemService($http, allocationItemModel) {

    	var service = {
            addToAllocation: addToAllocation,
            getProductsForAllocation: getProductsForAllocation,
            saveAllocationItem: saveAllocationItem,
            removeFromAllocation: removeFromAllocation
        };
    	var urlBase = '/api/allocations';

        return service;

        function addToAllocation(allocationID, productID, productTypeID, productPriceID) {

            var data = {
                'allocationID': allocationID,
                'productID': productID,
                'productTypeID': productTypeID,
                'productPriceID': productPriceID
            };
            return $http.get(urlBase + '?method=addToAllocation', {params:data});
        };

        function getProductsForAllocation(allocationID) {
            var data = {'allocationID': allocationID};
            return $http
                .get(urlBase + '?method=getProductsForAllocation', {params:data})
                .then(function(response) {
                    allocationItemModel.products = cleanAllocationItemData(response.data);
                })
        };

        function saveAllocationItem(allocationID, item) {
            var data = {
                'allocationID': allocationID,
                'allocation': item
            }

            return $http
                .post(urlBase + '?method=saveAllocationItem', data)
                .then(function(response) {
                    allocationItemModel.products = cleanAllocationItemData(response.data);
                });
        };

        function removeFromAllocation(allocationID, productID, productTypeID, productPriceID) {
            var data = {
                'allocationID': allocationID,
                'productID': productID,
                'productTypeID': productTypeID,
                'productPriceID': productPriceID

            };
            return $http.get(urlBase + '?method=removeFromAllocation', {params:data});
        };

        function cleanAllocationItemData(data) {
            angular.forEach(data, function(value, key) {
                var item = data[key];

                // the logic for deactivated is inverted single the update backend function is inverted
                // if the db has 0, the item is "active", so the checkbox needs to be true
                data[key].deactivated = (item.deactivated == 0);
                data[key].isallowbuyzero = (item.isallowbuyzero == 1);
                data[key].isallowwishlist = (item.isallowwishlist == 1);
                data[key].isallowwishlistdeactive = (item.isallowwishlistdeactive == 1);
                data[key].defaultquantity = (isNaN(parseInt(item.defaultquantity))) ? 0 : item.defaultquantity;
            });

            return data;
        };
    }
})();
