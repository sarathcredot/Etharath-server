

import { handleResponse } from "../../utils/responseHandler"
import { Request, Response } from 'express';
import { vendorOrderService } from "../../services/vender/orderService"



export const vendorOrderController = {


    getAllMyOrders: async (req: any, res: Response) => {

        try {

            const {
                search,
                status,
                limit = 10,
                page = 1,
                startDate,
                endDate

            } = req.query

            const result = await vendorOrderService.getAllMyOrders(req.user, {
                search,
                status,
                limit: Number(limit),
                page: Number(page),
                startDate,
                endDate,

            })

            handleResponse.handleSuccess(res, result, "order fetched successfully", 200);


        } catch (error: any) {

            handleResponse.handleError(res, "", error, 500)

        }
    },

    getAllOrdersByNotClaimRequest:async (req: any, res: Response) => {
        try {
           
            const result =await vendorOrderService.getAllOrdersByNotClaimRequest(req.user);
            handleResponse.handleSuccess(res, result, "Orders fetched successfully", 200);
       
        } catch (error: any) {
          
            handleResponse.handleError(res, "", error.message, 500);
        }
    },

    getOrderById: async (req: Request, res: Response) => {

        try {

            const { orderId } = req.params

            const result = await vendorOrderService.getOrderById(orderId)

            handleResponse.handleSuccess(res, result, "Order fetched successfully", 200);
        } catch (error: any) {
            handleResponse.handleError(res, "", error.message, 500);
        }
    },
    updateOrderStatus: async (req: Request, res: Response) => {
        try {
            const { orderId } = req.params;
            // const { status, assignedTo,paymentMethod } = req.body;
            console.log("req.body", req.body);

            const result = await vendorOrderService.updateOrderStatus(orderId, req.body);
            handleResponse.handleSuccess(res, result, "Order status updated successfully", 200);
        } catch (error: any) {
            handleResponse.handleError(res, "", error.message, 500);
        }
    },
    updateOrderPrice: async (req: Request, res: Response) => {
        try {
            const { orderId } = req.params;
            const { newPrice } = req.body;

            const result = await vendorOrderService.updateOrderPrice(orderId, newPrice);
            handleResponse.handleSuccess(res, result, "Order price updated successfully", 200);
        } catch (error: any) {
            handleResponse.handleError(res, "", error.message, 500);
        }
    },

    addDiscountinOrder: (req: Request, res: Response) => {

        try {
            const { orderId } = req.params;
            const { discount } = req.body;

            const result = vendorOrderService.addDiscountinOrder(orderId, discount);
            handleResponse.handleSuccess(res, result, "Discount added successfully", 200);
        } catch (error: any) {
            handleResponse.handleError(res, "", error.message, 500);
        }
    },

    deleteOrderById: (req: Request, res: Response) => {

        try {

            const { orderId } = req.params

            const result = vendorOrderService.deleteOrderById(orderId)

            handleResponse.handleSuccess(res, result, "Order deleted successfully", 200);
        } catch (error: any) {
            handleResponse.handleError(res, "", error.message, 500);
        }

    },

    createOrder: async (req: any, res: Response) => {
        try {
            const user = req.user;
            const orderData = req.body;

            const result = await vendorOrderService.createOrder(user, orderData);

            handleResponse.handleSuccess(res, result, "Order created successfully", 201);

        } catch (error: any) {

            handleResponse.handleError(res, "", error, 500);

        }
    },



}