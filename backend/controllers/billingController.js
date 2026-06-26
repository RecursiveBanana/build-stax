const Invoice = require('../models/Invoice');
const Payment = require('../models/Payment');
const Project = require('../models/Project');
const PDFDocument = require('pdfkit');

// @desc    Get all invoices
// @route   GET /api/billing/invoices
// @access  Admin
const getInvoices = async (req, res) => {
    try {
        const invoices = await Invoice.find()
            .populate('client', 'name email')
            .populate('project', 'name')
            .sort({ createdAt: -1 });
        res.json(invoices);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Create a new invoice
// @route   POST /api/billing/invoices
// @access  Admin
const createInvoice = async (req, res) => {
    try {
        const { client, project, items, dueDate, gstEnabled } = req.body;

        // Calculate Subtotal
        const subtotal = items.reduce((acc, item) => acc + (Number(item.amount) || 0), 0);

        // Calculate Tax
        const taxRate = gstEnabled ? 18 : 0;
        const taxAmount = (subtotal * taxRate) / 100;

        // Calculate Total Amount
        const amount = subtotal + taxAmount;

        // Generate Invoice Number (Simple logic: INV-YYYY-RANDOM)
        const year = new Date().getFullYear();
        const random = Math.floor(1000 + Math.random() * 9000);
        const invoiceNumber = `INV-${year}-${random}`;

        const invoice = await Invoice.create({
            client,
            project,
            invoiceNumber,
            amount,
            subtotal,
            taxRate,
            taxAmount,
            dueDate,
            items
        });

        // Notification Logic
        const { sendNotification } = require('./notificationController');
        await sendNotification(
            client,
            'New Invoice Generated',
            `A new invoice ${invoiceNumber} for ₹${amount} has been generated. Due date: ${new Date(dueDate).toLocaleDateString()}`,
            'PAYMENT',
            invoice._id
        );

        res.status(201).json(invoice);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Record a payment
// @route   POST /api/billing/payments
// @access  Admin
const recordPayment = async (req, res) => {
    try {
        const { invoiceId, amount, method, transactionId } = req.body;

        const invoice = await Invoice.findById(invoiceId);
        if (!invoice) {
            return res.status(404).json({ message: 'Invoice not found' });
        }

        const payment = await Payment.create({
            invoice: invoiceId,
            client: invoice.client,
            amount,
            method,
            transactionId,
        });

        // Update Invoice status if fully paid
        // For simplicity, if payment amount >= invoice amount, mark as Paid. 
        // In real app, calculate total payments.
        if (amount >= invoice.amount) {
            invoice.status = 'Paid';
            await invoice.save();
        }

        res.status(201).json(payment);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Get billing stats
// @route   GET /api/billing/stats
// @access  Admin
const getBillingStats = async (req, res) => {
    try {
        // Total Received (Sum of all payments)
        const payments = await Payment.find();
        const totalReceived = payments.reduce((acc, curr) => acc + curr.amount, 0);

        // Pending (Sum of unpaid invoices)
        const pendingInvoices = await Invoice.find({ status: 'Pending' });
        const pendingAmount = pendingInvoices.reduce((acc, curr) => acc + curr.amount, 0);

        // Overdue (Sum of overdue invoices)
        const overdueInvoices = await Invoice.find({ status: 'Overdue' }); // Note: Need a cron to update status to Overdue based on date
        // Or filter by date here if status isn't auto-updated
        const now = new Date();
        const strictlyOverdue = await Invoice.find({ status: 'Pending', dueDate: { $lt: now } });
        const overdueAmount = strictlyOverdue.reduce((acc, curr) => acc + curr.amount, 0) +
            overdueInvoices.reduce((acc, curr) => acc + curr.amount, 0);

        res.json({
            received: totalReceived,
            pending: pendingAmount,
            overdue: overdueAmount
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Get client invoices
// @route   GET /api/billing/my-invoices
// @access  Private
const getClientInvoices = async (req, res) => {
    try {
        const invoices = await Invoice.find({ client: req.user._id })
            .populate('project', 'name')
            .sort({ createdAt: -1 });
        res.json(invoices);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Get client payments
// @route   GET /api/billing/my-payments
// @access  Private
const getMyPayments = async (req, res) => {
    try {
        const payments = await Payment.find({ client: req.user._id })
            .populate({
                path: 'invoice',
                select: 'invoiceNumber project',
                populate: { path: 'project', select: 'name' }
            })
            .sort({ createdAt: -1 });
        res.json(payments);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Submit a payment (Client)
// @route   POST /api/billing/pay
// @access  Private
const submitPayment = async (req, res) => {
    try {
        const { invoiceId, amount, method, transactionId, proof, notes } = req.body;

        const invoice = await Invoice.findById(invoiceId);
        if (!invoice) {
            return res.status(404).json({ message: 'Invoice not found' });
        }

        // Verify ownership
        if (invoice.client.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'Not authorized' });
        }

        const payment = await Payment.create({
            invoice: invoiceId,
            client: req.user._id,
            amount,
            method,
            transactionId,
            proof,
            notes,
            status: 'Pending'
        });

        // Notification for Admin (could be enhanced to notify specific admins)
        // const { sendNotification } = require('./notificationController');
        // Notify admin...

        res.status(201).json(payment);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Verify/Reject Payment (Admin)
// @route   PUT /api/billing/payments/:id/verify
// @access  Admin
const verifyPayment = async (req, res) => {
    try {
        const { status } = req.body; // 'Verified' or 'Rejected'
        const payment = await Payment.findById(req.params.id);

        if (!payment) return res.status(404).json({ message: 'Payment not found' });

        payment.status = status;
        await payment.save();

        if (status === 'Verified') {
            const invoice = await Invoice.findById(payment.invoice);
            if (invoice) {
                invoice.paidAmount = (invoice.paidAmount || 0) + payment.amount;

                // Check if fully paid
                // Allow a small margin of error for floating point, or strict check
                if (invoice.paidAmount >= invoice.amount) {
                    invoice.status = 'Paid';
                } else if (invoice.status === 'Pending' || invoice.status === 'Overdue') {
                    // Could set to 'Partially Paid' if enum supported, otherwise keep Pending/Overdue
                    // For now, if partial, we keep current status unless it was Overdue?
                }

                await invoice.save();
            }
        }

        res.json(payment);

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Get all payments (Admin)
// @route   GET /api/billing/payments
// @access  Admin
// @desc    Download Invoice PDF
// @route   GET /api/billing/invoices/:id/download
// @access  Private (Admin & Owner Client)
const downloadInvoice = async (req, res) => {
    try {
        const invoice = await Invoice.findById(req.params.id)
            .populate('client', 'name email address phone')
            .populate('project', 'name');

        if (!invoice) {
            return res.status(404).json({ message: 'Invoice not found' });
        }

        // Authorization Check
        if (req.user.role !== 'admin' && invoice.client._id.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'Not authorized' });
        }

        const doc = new PDFDocument({ margin: 50 });

        // Set response headers
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename=invoice-${invoice.invoiceNumber}.pdf`);

        doc.pipe(res);

        // --- PDF Content Generation ---

        // 1. Header
        doc.fillColor('#444444')
            .fontSize(20)
            .text('INVOICE', 50, 57)
            .fontSize(10)
            .text('BuildStax', 200, 50, { align: 'right' })
            .text('35-51-26, abhyanjaneya nagar,', 200, 65, { align: 'right' })
            .text('teachers colony, Tanuku-534211,', 200, 80, { align: 'right' })
            .text('Andhra pradesh, India', 200, 95, { align: 'right' })
            .moveDown();

        // 2. Client Details
        doc.fillColor('#000000')
            .fontSize(20)
            .text('Invoice For:', 50, 130);

        doc.fontSize(10)
            .text(invoice.client.name, 50, 160)
            .text(invoice.client.email, 50, 175)
            .text(invoice.client.phone || '', 50, 190)
            .moveDown();

        // 3. Invoice Details
        doc.fontSize(10)
            .text(`Invoice Number: ${invoice.invoiceNumber}`, 400, 160, { align: 'right' })
            .text(`Date: ${new Date(invoice.issuedDate).toLocaleDateString()}`, 400, 175, { align: 'right' })
            .text(`Due Date: ${new Date(invoice.dueDate).toLocaleDateString()}`, 400, 190, { align: 'right' })
            .text(`Amount Due: Rs. ${(invoice.amount - (invoice.paidAmount || 0)).toLocaleString()}`, 400, 205, { align: 'right' })
            .moveDown();

        // 4. Line Items Table Header
        const tableTop = 250;
        doc.font('Helvetica-Bold');
        doc.text('Description', 50, tableTop);
        doc.text('Amount (Rs.)', 400, tableTop, { align: 'right' });
        doc.moveTo(50, tableTop + 15).lineTo(550, tableTop + 15).stroke();
        doc.font('Helvetica');

        // 5. Line Items
        let i = 0;
        let position = 0;

        invoice.items.forEach((item, index) => {
            position = tableTop + 30 + (i * 30);
            doc.fontSize(10)
                .text(item.description, 50, position)
                .text(item.amount.toLocaleString(), 400, position, { align: 'right' });

            // Divider
            doc.strokeColor('#aaaaaa')
                .lineWidth(1)
                .moveTo(50, position + 20)
                .lineTo(550, position + 20)
                .stroke();

            i++;
        });

        // 6. Totals
        const subtotalPos = position + 40;
        doc.fontSize(10)
            .text('Subtotal:', 350, subtotalPos, { align: 'right', width: 90 })
            .text(`Rs. ${invoice.subtotal.toLocaleString()}`, 440, subtotalPos, { align: 'right', width: 100 });

        if (invoice.taxAmount > 0) {
            doc.text(`GST (${invoice.taxRate}%):`, 350, subtotalPos + 15, { align: 'right', width: 90 })
                .text(`Rs. ${invoice.taxAmount.toLocaleString()}`, 440, subtotalPos + 15, { align: 'right', width: 100 });
        }

        const totalPos = subtotalPos + (invoice.taxAmount > 0 ? 30 : 15);
        doc.font('Helvetica-Bold')
            .text('Total:', 350, totalPos, { align: 'right', width: 90 })
            .text(`Rs. ${invoice.amount.toLocaleString()}`, 440, totalPos, { align: 'right', width: 100 });

        doc.font('Helvetica')
            .text('Paid:', 350, totalPos + 15, { align: 'right', width: 90 })
            .text(`Rs. ${(invoice.paidAmount || 0).toLocaleString()}`, 440, totalPos + 15, { align: 'right', width: 100 });

        doc.fillColor('#cc0000')
            .text('Balance Due:', 350, totalPos + 30, { align: 'right', width: 90 })
            .text(`Rs. ${(invoice.amount - (invoice.paidAmount || 0)).toLocaleString()}`, 440, totalPos + 30, { align: 'right', width: 100 });

        // Footer
        doc.fillColor('#444444')
            .fontSize(10)
            .text('Thank you for your business.', 50, 700, { align: 'center', width: 500 });

        doc.end();

    } catch (error) {
        console.error(error);
        if (!res.headersSent) {
            res.status(500).json({ message: 'Server error' });
        }
    }
};

const getPayments = async (req, res) => {
    try {
        const { status } = req.query;
        let query = {};
        if (status) {
            query.status = status;
        }

        const payments = await Payment.find(query)
            .populate('client', 'name email')
            .populate({
                path: 'invoice',
                select: 'invoiceNumber project amount paidAmount status',
                populate: { path: 'project', select: 'name' }
            })
            .sort({ date: -1 });

        res.json(payments);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Delete invoice
// @route   DELETE /api/billing/invoices/:id
// @access  Admin
const deleteInvoice = async (req, res) => {
    try {
        const invoice = await Invoice.findById(req.params.id);

        if (!invoice) {
            return res.status(404).json({ message: 'Invoice not found' });
        }

        // Optional: Check if invoice has payments associated before deleting?
        // For now, allow deletion, but in robust system might want to restrict or cascade.
        // Assuming cascade delete or manual handling isn't strictly required by prompt.

        await invoice.deleteOne();
        res.json({ message: 'Invoice removed' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

module.exports = {
    getInvoices,
    createInvoice,
    recordPayment,
    getBillingStats,
    getClientInvoices,
    getMyPayments,
    submitPayment,
    verifyPayment,
    getPayments,
    downloadInvoice,
    deleteInvoice
};
