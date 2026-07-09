import { saveLedgerMapping } from './src/controllers/ledger.controller';
import sequelize from './src/config/database';

(async () => {
  try {
    const req = {
      body: {
        location: 'loc',
        period_from: '2023-01-01',
        period_to: '2023-12-31',
        financial_reporting: 'fin',
        items: [
          {
            gl_code: '123',
            gl_description: 'test',
            head1: '', head2: '', head3: '', head4: '', head5: '',
            amount: '100', amount1: '200'
          }
        ]
      }
    } as any;
    const res = {
      status: (code: any) => { console.log('STATUS:', code); return res; },
      json: (data: any) => { console.log('JSON:', data); return res; }
    } as any;

    await sequelize.authenticate();
    console.log('Authenticated');
    await saveLedgerMapping(req, res);
    console.log('Done');
  } catch (err) {
    console.error('Error:', err);
  } finally {
    await sequelize.close();
  }
})();
