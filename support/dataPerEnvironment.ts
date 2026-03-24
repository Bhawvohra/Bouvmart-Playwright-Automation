// dev data

import devPlp from './dev/plp.dev.json';
import devPdp from './dev/pdp.dev.json';
import devAccount from './dev/account.json';
import devUsers from './dev/users.dev.json';
import devProducts from './dev/devProducts.json';
// UAT data
import uatAccount from './uat/account.json';
import uatPlp from './uat/plp.uat.json';
import uatPdp from './uat/pdp.uat.json';
import uatProducts from './uat/uatProducts.json';
import uatUsers from './uat/users.uat.json';



// PROD data
// TODO ADD LATER

const devEnv = "DEV";
const uatEnv = "UAT";
const currentEnv = process.env.ENVIRONMENT || devEnv; // Default to 'dev'

export const currentEnvironment = currentEnv;

console.log("Current environment: ", currentEnv);

function getAccount() {
  let account;
  switch (currentEnv) {
    case devEnv:
      account = devAccount;
      break;
    case uatEnv:
      account = uatAccount;
      break;
    default:
  }
  return account;
}

// function getAssortments() {
//   let assortments;
//   switch (currentEnv) {
//     case devEnv:
//       assortments = devAssortments;
//       break;
//     case uatEnv:
//       assortments = uatAssortments;
//       break;
//     default:
//   }
//   return assortments;
// }

function getUsers() {
  let users;
  switch (currentEnv) {
    case devEnv:
      users = devUsers;
      break;
    case uatEnv:
      users = uatUsers;
      break;
    default:
  }
  return users;
}

function getPlp() {
  let plp;
  switch (currentEnv) {
    case devEnv:
      plp = devPlp;
      break;
    case uatEnv:
      plp = uatPlp;
      break;
    default:
  }
  return plp;
}

function getPdp() {
  let pdp;
  switch (currentEnv) {
    case devEnv:
      pdp = devPdp;
      break;
    case uatEnv:
      pdp = uatPdp;
      break;
    default:
  }
  return pdp;
}

// function getSortBy() {
//   let sortBy;
//   switch (currentEnv) {
//     case devEnv:
//       sortBy = devSortBy;
//       break;
//     case uatEnv:
//       sortBy = uatSortBy;
//       break;
//     default:
//   }
//   return sortBy;
// }

function getProducts() {
  let products;
  switch (currentEnv) {
    case devEnv:
      products = devProducts;
      break;
    case uatEnv:
      products = uatProducts;
      break;
    default:
  }
  return products;
}

/**
 * Note: approach with using function is stable because mapping is explicit. 
 * In 2nd approach mapping is not explicit and happens time-to-time wrong env files are read.

 * 
 */
const dataPerEnvironment = {
  account: getAccount(),
  // assortments: getAssortments(),
  // sortBy: getSortBy(),
  users: getUsers(),
  plp: getPlp(),
  pdp: getPdp(),
  products: getProducts()
};

export const {
  account,
  // assortments,
  // sortBy,
  users,
  plp,
  pdp,
  products
} = dataPerEnvironment;




