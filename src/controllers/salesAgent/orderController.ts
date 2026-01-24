

import { handleResponse } from "../../utils/responseHandler"
import { Request, Response } from 'express';
import { salesAgentOrderService } from "../../services/salesAgent/orderService"



export const salesAgentOrderController = {

    getAllOrdersByLocation: async (req: any, res: Response) => {

        try {

            const userId = req.user._id;
            const {
                search,
                page = 1,
                limit = 10
            } = req.query;

            const orders = await salesAgentOrderService.getAllOrdersByLocation(userId, {
                search,
                page: Number(page),
                limit: Number(limit)
            })
            handleResponse.handleSuccess(res, orders, "Orders fetched successfully", 200);


        } catch (error: any) {

            handleResponse.handleError(res, "", error, 500);

        }

    },

    getAllOrdersByNotClaimRequest: (req: any, res: Response) => {
        try {

            const userId = req.user._id;
            const result = salesAgentOrderService.getAllOrdersByNotClaimRequest(userId);
            handleResponse.handleSuccess(res, result, "Orders fetched successfully", 200);

        } catch (error: any) {

            handleResponse.handleError(res, "", error.message, 500);
        }
    },

    getAllMyAssignedOrders: async (req: any, res: Response) => {

        try {

            const userId = req.user._id;
            const { search,
                status,
                page,
                limit } = req.query;

            const orders = await salesAgentOrderService.getAllMyAssignedOrders(userId, {
                search,
                status,
                page: Number(page) || 1,
                limit: Number(limit) || 10
            });

            handleResponse.handleSuccess(res, orders, " Assigned Orders fetched successfully", 200);

        } catch (error: any) {
            handleResponse.handleError(res, "", error.message, 500);

        }

    },

    getAllMyAssignedOrdersHistory: async (req: any, res: Response) => {

        try {

            const userId = req.user._id;
            const { search,
                status,
                page,
                limit } = req.query;

            const orders = await salesAgentOrderService.getAllMyAssignedOrdersHistory(userId, {
                search,
                status,
                page: Number(page) || 1,
                limit: Number(limit) || 10
            });

            handleResponse.handleSuccess(res, orders, "Orders history fetched successfully", 200);

        } catch (error: any) {
            handleResponse.handleError(res, "", error.message, 500);

        }

    },

    orderSelfAssigned: async (req: any, res: Response) => {

        try {

            const userId = req.user._id;
            const { orderId } = req.params

            const result = await salesAgentOrderService.orderSelfAssigned(userId, orderId)
            handleResponse.handleSuccess(res, result, "Assigned Orders fetched successfully", 200);

        } catch (error: any) {

            handleResponse.handleError(res, "", error.message, 500);
        }
    },

    orderSelfDrop: async (req: any, res: Response) => {

        try {

            const userId = req.user._id;
            const { orderId } = req.params

            const result = await salesAgentOrderService.orderSelfDrop(userId, orderId)
            handleResponse.handleSuccess(res, result, "Order droped successfully", 200);

        } catch (error: any) {

            handleResponse.handleError(res, "", error.message, 500);

        }

    },

    getOrderById: async (req: Request, res: Response) => {
        try {
            const { orderId } = req.params;
            const result = await salesAgentOrderService.getOrderById(orderId);
            handleResponse.handleSuccess(res, result, "Order fetched successfully", 200);
        } catch (error: any) {
            handleResponse.handleError(res, "", error.message, 500);
        }
    },

    updateOrderDetails: async (req: Request, res: Response) => {
        try {
            const { orderId } = req.params;

            const result = await salesAgentOrderService.updateOrderDetails(orderId, req.body);
            handleResponse.handleSuccess(res, result, "Order details updated successfully", 200);
        } catch (error: any) {
            handleResponse.handleError(res, "", error.message, 500);
        }
    },


    // create order

    createOrder: async (req: any, res: Response) => {
        try {
            const userId = req.user._id;
            const orderData = req.body;

            const result = await salesAgentOrderService.createOrder(userId, orderData);

            handleResponse.handleSuccess(res, result, "Order created successfully", 201);

        } catch (error: any) {

            handleResponse.handleError(res, "", error, 500);

        }
    },

    getAllCreatedOrders: async (req: any, res: Response) => {

        try {

            const userId = req.user._id;
            const {
                search,
                page = 1,
                limit = 10
            } = req.query;

            const orders = await salesAgentOrderService.getAllCreatedOrders(userId, {
                search,
                page: Number(page),
                limit: Number(limit)
            })
            handleResponse.handleSuccess(res, orders, "Orders fetched successfully", 200);

        } catch (error: any) {

            handleResponse.handleError(res, "", error, 500);
        }
    }




}