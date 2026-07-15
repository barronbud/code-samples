(function() {
    angular
        .module('allocations.order-template')
        .controller('AllocationItemsController', AllocationItemsController);

    function AllocationItemsController($scope, $rootScope, allocationsService,
        allocationsModel, allocationItemService, allocationItemModel,
        collateralService, collateralModel, wineryModel) {
        var vm = this;

        // functions
        vm.isNumber = angular.isNumber;
        vm.saveProduct = saveProduct;
        vm.remove = remove;
        vm.removeCollateral = removeCollateral;
        vm.changeProductRequired = changeProductRequired;
        vm.changeMinimumQuantity = changeMinimumQuantity;
        vm.changeMaximumQuantity = changeMaximumQuantity;
        vm.changeQuantityIncrement = changeQuantityIncrement;
        vm.handleWishList = handleWishList;
        vm.handleWishListDeactive = handleWishListDeactive;
        // data
        vm.allocation = {};
        vm.itemModel = allocationItemModel;
        vm.wineryModel = wineryModel;
        vm.allocationItems = [];
        vm.allocationCollateral = [];
        vm.subtotal = 0.00;
        vm.allocationItemUpdateMessage = '';
        vm.messagetype = '';
        vm.quantityChanges = {};
        vm.priceChanges = {};

        $scope.$on('allocation_template_updated', function(e, args) {
            vm.allocationItemUpdateMessage = '';
            vm.messagetype = '';

            vm.allocation = allocationsModel.currentallocation;

            allocationItemService
                .getProductsForAllocation(args.allocationID)
                .then(function() {
                    vm.allocationItems = allocationItemModel.products;

                    angular.forEach(vm.allocationItems, function(value, key) {
                        var item = vm.allocationItems[key];

                        // this will write to item, which is vm.allocationItems[key]
                        generateCustomSelectOptions(item);

                        vm.allocationItems[key].availablequantity = (! isNaN(parseInt(item.allocationcount))) ? item.allocationcount - item.allocated : item.count - item.inventoryallocated;
                    });

                    collateralService
                        .getAppliedCollateral(args.allocationID)
                        .then(function() {
                            vm.allocationCollateral = collateralModel.appliedCollateral;
                        });
                });
        });

        function saveProduct(item) {
            var allocationID = allocationsModel.currentallocation.allocationid;

            // check logical rules
            var currentMinimumQuantity = parseInt(item.minimumorder) || 1;
            var currentMaximumQuantity = parseInt(item.allocationperuser) || 1;
            if (currentMinimumQuantity > currentMaximumQuantity || currentMaximumQuantity < currentMinimumQuantity) {
                vm.allocationItemUpdateMessage = 'Min/Max values must be valid in order to save.';
                vm.messagetype = 'alert-warning';
                return false;
            }

            allocationItemService
                .saveAllocationItem(allocationID, item)
                .then(function() {
                    vm.allocationItemUpdateMessage = 'Product configuration saved!';
                    vm.messagetype = 'alert-success';

                    $rootScope.$broadcast(
                        'allocation_template_updated',
                        {allocationID: allocationID}
                    );
                });
        };

        function remove(allocationID, item) {
            if (item.orderedproduct === 0) {
                allocationItemService
                    .removeFromAllocation(
                        allocationID,
                        item.productid,
                        item.producttypeid,
                        item.productpriceid
                    )
                    .then(function() {
                        $rootScope.$broadcast(
                            'allocation_template_updated',
                            {allocationID: allocationID}
                        );
                    });
            } else {
                bootbox.alert('This Product can not be removed from this Allocation because at least one order has been made including this product. You can deactivate this product by un-checking the Is Active for this allocation option.');
            }
        };

        function removeCollateral(allocationID, item) {
            allocationsService
                .removeCollateral(
                    allocationID,
                    item.productid
                )
                .then(function() {
                    $rootScope.$broadcast(
                        'allocation_template_updated',
                        {allocationID: allocationID}
                    );
                });
        };

        function changeProductRequired(item) {
            generateCustomSelectOptions(item, true);
        };

        function changeQuantityIncrement(item) {
            var newIncrement = parseInt(item.mustbuyincrement);

            if (! isNaN(newIncrement)) {
                item.minimumorder = calculateQuantityIncrement(item.minimumorder, newIncrement);
                item.allocationperuser = calculateQuantityIncrement(item.allocationperuser, newIncrement);
                item.mustbuyincrement = calculateQuantityIncrement(item.mustbuyincrement, newIncrement);
            }

            generateCustomSelectOptions(item, true);

            if (! isNaN(newIncrement)) {
                item.defaultquantity = newIncrement;
            }
        };

        function changeMinimumQuantity(item) {
            var newMinimumQuantity = parseInt(item.minimumorder) || 1;
            var currentDefaultQuantity = parseInt(item.requiredquantity) || 1;
            var currentMaximumQuantity = parseInt(item.allocationperuser) || 1;

            if (newMinimumQuantity >= currentMaximumQuantity) {
                // set the min to default of 1 if they exceed the current max
                item.minimumorder = 1;
                newMinimumQuantity = 1;
            }

            if (item.isrequired) {
                if (newMinimumQuantity !== currentDefaultQuantity) {
                    item.requiredquantity = newMinimumQuantity;
                    generateCustomSelectOptions(item, true);
                }
            }
        };

        function changeMaximumQuantity(item) {
            var minimumQuantity = parseInt(item.minimumorder) || 1;
            var maximumQuantity = parseInt(item.allocationperuser) || 1;

            if (maximumQuantity >= minimumQuantity) {
                generateCustomSelectOptions(item, true);
            }
        };

        function generateCustomSelectOptions(item, resetMinimums) {
            var options = [];

            var minimumAllowedQuantity = (item.deactivated) ? parseInt(item.minimumorder) : 0;
            var maximumAllowedQuantity = (parseInt(item.allocationperuser) == NaN || parseInt(item.allocationperuser)) ? parseInt(item.allocationperuser) : 24;
            var start = (! item.isallowbuyzero) ? 0 : minimumAllowedQuantity
            var defaultStep = (parseInt(item.mustbuyincrement) > 0) ? parseInt(item.mustbuyincrement) : 1;

            for (var x = start; x <= maximumAllowedQuantity; x += defaultStep) {
                options.push(x);
            }

            if (typeof resetMinimums != 'undefined' && resetMinimums) {
                item.defaultquantity = start;
                item.minimumorder = minimumAllowedQuantity;
            }

            item.selectoptions = options;
        };

        function calculateQuantityIncrement(field, newIncrement) {
            var quantity = parseInt(field) || 0;

            if (quantity % newIncrement > 0 || quantity == 0) {
                if (quantity > newIncrement) {
                    return quantity - (quantity % newIncrement)
                } else {
                    return newIncrement;
                }
            }

            return quantity;
        };

        function handleWishList(item) {
            if (! item.isallowwishlist) {
                item.isallowwishlistdeactive = false;
                item.deactivemessage = '';
            }
        };

        function handleWishListDeactive(item) {
            if (! item.isallowwishlistdeactive) {
                item.deactivemessage = '';
            }
        };

    }
})();
