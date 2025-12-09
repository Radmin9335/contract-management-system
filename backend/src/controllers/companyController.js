// /backend/src/controllers/companyController.js
const Company = require('../models/Company');
const Contract = require('../models/Contract');
const { sequelize } = require('../config/database'); // تغییر این خط
const { Op } = require('sequelize');

class AppError extends Error {
  constructor(message, status = 500, name = 'AppError') {
    super(message);
    this.status = status;
    this.name = name;
  }
}

const companyController = {
  /**
   * دریافت لیست شرکت‌ها
   */
  getAllCompanies: async (req, res, next) => {
    try {
      const {
        page = 1,
        limit = 10,
        search = '',
        type = '',
        status = 'فعال',
        sortBy = 'created_at',
        sortOrder = 'DESC'
      } = req.query;

      const offset = (page - 1) * limit;

      // ایجاد شرطهای جستجو
      const whereConditions = {};

      if (search) {
        whereConditions[Op.or] = [
          { name: { [Op.like]: `%${search}%` } },
          { registration_number: { [Op.like]: `%${search}%` } },
          { national_id: { [Op.like]: `%${search}%` } },
          { contact_person: { [Op.like]: `%${search}%` } }
        ];
      }

      if (type) {
        whereConditions.type = type;
      }

      if (status) {
        whereConditions.status = status;
      }

      // دریافت شرکت‌ها
      const { count, rows: companies } = await Company.findAndCountAll({
        where: whereConditions,
        limit: parseInt(limit),
        offset: parseInt(offset),
        order: [[sortBy, sortOrder.toUpperCase()]],
        attributes: { exclude: ['updated_by'] }
      });

      // دریافت آمار قراردادهای هر شرکت - به صورت ساده‌تر
      const companiesWithStats = await Promise.all(
        companies.map(async (company) => {
          // شمارش قراردادها
          const totalContracts = await Contract.count({
            where: { company_id: company.id }
          });

          // مجموع مبالغ
          const contracts = await Contract.findAll({
            where: { company_id: company.id },
            attributes: ['final_amount', 'status']
          });

          const totalAmount = contracts.reduce((sum, contract) => 
            sum + (parseFloat(contract.final_amount) || 0), 0);
          
          const activeContracts = contracts.filter(c => c.status === 'فعال').length;

          const companyData = company.toJSON();
          return {
            ...companyData,
            stats: {
              total_contracts: totalContracts,
              total_amount: totalAmount,
              active_contracts: activeContracts
            }
          };
        })
      );

      res.json({
        success: true,
        data: companiesWithStats,
        pagination: {
          total: count,
          page: parseInt(page),
          limit: parseInt(limit),
          totalPages: Math.ceil(count / limit)
        }
      });
    } catch (error) {
      console.error('خطا در دریافت شرکت‌ها:', error);
      next(error);
    }
  },

  /**
   * دریافت یک شرکت
   */
  getCompanyById: async (req, res, next) => {
    try {
      const { id } = req.params;

      const company = await Company.findByPk(id, {
        include: [{
          model: Contract,
          as: 'contracts',
          attributes: ['id', 'title', 'final_amount', 'status', 'start_date', 'end_date']
        }]
      });

      if (!company) {
        throw new AppError('شرکت مورد نظر یافت نشد', 404, 'NotFoundError');
      }

      // دریافت آمار به صورت ساده
      const contracts = await Contract.findAll({
        where: { company_id: id },
        attributes: ['final_amount', 'status']
      });

      const totalContracts = contracts.length;
      const totalAmount = contracts.reduce((sum, contract) => 
        sum + (parseFloat(contract.final_amount) || 0), 0);
      const activeContracts = contracts.filter(c => c.status === 'فعال').length;
      const pendingContracts = contracts.filter(c => c.status === 'در انتظار تایید').length;

      const companyData = company.toJSON();
      companyData.stats = {
        total_contracts: totalContracts,
        total_amount: totalAmount,
        active_contracts: activeContracts,
        pending_contracts: pendingContracts
      };

      res.json({
        success: true,
        data: companyData
      });
    } catch (error) {
      console.error('خطا در دریافت شرکت:', error);
      next(error);
    }
  },

  /**
   * ایجاد شرکت جدید
   */
  createCompany: async (req, res, next) => {
    try {
      const companyData = req.body;

      // بررسی وجود شرکت با همین شناسه ملی
      if (companyData.national_id) {
        const existingCompany = await Company.findOne({
          where: { national_id: companyData.national_id }
        });

        if (existingCompany) {
          throw new AppError('شرکت با این شناسه ملی قبلاً ثبت شده است', 409);
        }
      }

      // ایجاد شرکت
      const company = await Company.create({
        ...companyData,
        created_by: req.user?.id || 1
      });

      res.status(201).json({
        success: true,
        message: 'شرکت با موفقیت ایجاد شد',
        data: company
      });
    } catch (error) {
      console.error('خطا در ایجاد شرکت:', error);
      next(error);
    }
  },

  /**
   * به‌روزرسانی شرکت
   */
  updateCompany: async (req, res, next) => {
    try {
      const { id } = req.params;
      const companyData = req.body;

      const company = await Company.findByPk(id);
      if (!company) {
        throw new AppError('شرکت مورد نظر یافت نشد', 404, 'NotFoundError');
      }

      // بررسی عدم تکراری بودن شناسه ملی
      if (companyData.national_id && companyData.national_id !== company.national_id) {
        const existingCompany = await Company.findOne({
          where: {
            national_id: companyData.national_id,
            id: { [Op.ne]: id }
          }
        });

        if (existingCompany) {
          throw new AppError('شناسه ملی تکراری است', 409);
        }
      }

      // به‌روزرسانی شرکت
      await company.update({
        ...companyData,
        updated_by: req.user?.id || 1
      });

      res.json({
        success: true,
        message: 'شرکت با موفقیت به‌روزرسانی شد',
        data: company
      });
    } catch (error) {
      console.error('خطا در به‌روزرسانی شرکت:', error);
      next(error);
    }
  },

  /**
   * حذف شرکت
   */
  deleteCompany: async (req, res, next) => {
    try {
      const { id } = req.params;

      const company = await Company.findByPk(id);
      if (!company) {
        throw new AppError('شرکت مورد نظر یافت نشد', 404, 'NotFoundError');
      }

      // بررسی وجود قراردادهای فعال
      const activeContracts = await Contract.count({
        where: {
          company_id: id,
          status: { [Op.in]: ['فعال', 'در انتظار تایید'] }
        }
      });

      if (activeContracts > 0) {
        throw new AppError(
          'امکان حذف شرکت با قراردادهای فعال وجود ندارد',
          400,
          'ValidationError'
        );
      }

      await company.destroy();

      res.json({
        success: true,
        message: 'شرکت با موفقیت حذف شد'
      });
    } catch (error) {
      console.error('خطا در حذف شرکت:', error);
      next(error);
    }
  },

  /**
   * دریافت آمار شرکت‌ها
   */
  getCompanyStats: async (req, res, next) => {
    try {
      const totalCompanies = await Company.count();
      const activeCompanies = await Company.count({ where: { status: 'فعال' } });
      const privateCompanies = await Company.count({ where: { type: 'خصوصی' } });
      const governmentCompanies = await Company.count({ where: { type: 'دولتی' } });

      // شرکت‌های با بیشترین قرارداد (نسخه ساده)
      const allCompanies = await Company.findAll({
        include: [{
          model: Contract,
          as: 'contracts',
          attributes: ['id', 'final_amount'],
          required: false
        }]
      });

      const topCompanies = allCompanies
        .map(company => ({
          id: company.id,
          name: company.name,
          contract_count: company.contracts.length,
          total_amount: company.contracts.reduce((sum, contract) => 
            sum + (parseFloat(contract.final_amount) || 0), 0)
        }))
        .sort((a, b) => b.contract_count - a.contract_count)
        .slice(0, 5);

      res.json({
        success: true,
        data: {
          total_companies: totalCompanies,
          active_companies: activeCompanies,
          private_companies: privateCompanies,
          government_companies: governmentCompanies,
          top_companies: topCompanies
        }
      });
    } catch (error) {
      console.error('خطا در دریافت آمار شرکت‌ها:', error);
      next(error);
    }
  },

  /**
   * جستجوی سریع شرکت‌ها
   */
  searchCompanies: async (req, res, next) => {
    try {
      const { query } = req.query;

      if (!query || query.length < 2) {
        return res.json({
          success: true,
          data: []
        });
      }

      const companies = await Company.findAll({
        where: {
          [Op.or]: [
            { name: { [Op.like]: `%${query}%` } },
            { national_id: { [Op.like]: `%${query}%` } },
            { registration_number: { [Op.like]: `%${query}%` } }
          ]
        },
        attributes: ['id', 'name', 'national_id', 'type', 'phone', 'email'],
        limit: 10
      });

      res.json({
        success: true,
        data: companies
      });
    } catch (error) {
      console.error('خطا در جستجوی شرکت‌ها:', error);
      next(error);
    }
  }
};

module.exports = companyController;